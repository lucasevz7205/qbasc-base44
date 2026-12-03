import { MapGenerationProvider } from './map-generation';
import React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import { listClaudeCollection } from '@/lib/study-store';
import { adaptStudy } from '@/lib/qb-real-model';
import { canUseArchitect, canReformulateQuestions } from '@/lib/account-boundary';
import { importPersonalMap, approvePersonalQuestionEditorial, loadPersonalStudy, savePersonalNodeFlashcard, saveSignupProfile, writePersonalStudy } from '@/lib/study-accounts';
import { clearSignupDetails, takeSignupDetails } from '@/lib/signup-details';
import { Button } from '@/components/qb/core/Button';

const RealStudyContext = React.createContext(null);
const collections = ['edital','questoes','respostas','revisao','cartoes_aval','planejamento','rodadas','simulados','config','diario','navegador','pegadinhas','materiais','pontos','curadoria','questoes_excluidas','analise','justificativas'];
async function loadRealData() {
  const results = {};
  // Apenas leituras podem ser repetidas; falhas temporárias não devem parecer perda de progresso.
  for (const collection of collections) {
    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        results[collection] = await listClaudeCollection(collection);
        lastError = null;
        break;
      } catch (error) {
        lastError = error;
        if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
      }
    }
    if (lastError) throw new Error('Falha ao ler ' + collection + ': ' + String(lastError?.message || 'erro de leitura').slice(0, 180));
  }
  if (!results.edital.length || !results.questoes.length) throw new Error('O edital ou o banco de questões da migração não está disponível.');
  return results;
}

// Nome e concurso do cadastro entram no perfil antes do primeiro carregamento, que cria o perfil padrão.
// Uma falha aqui não bloqueia o acesso: a administração ajusta o perfil depois.
async function applySignupDetails() {
  const storage = window.sessionStorage;
  const details = takeSignupDetails(storage);
  if (!details) return;
  clearSignupDetails(storage);
  try { await saveSignupProfile({ data: details }); } catch { /* perfil padrão criado a seguir */ }
}

async function persist(collection, id, data) {
  const docs=base44.entities.ClaudeDocument, parts=base44.entities.ClaudeDocumentPart;
  const match={collection,legacy_id:id};
  const rows=await docs.filter(match,'id',2);
  const payload={...data,id};
  if(collection==='questoes_excluidas' && rows.length) return payload;
  if(rows.length>1)throw new Error('Identificador duplicado. A gravação foi interrompida.');
  const chunks=Array.from(JSON.stringify(payload));
  let payload_json=chunks.join('');
  if(payload_json.length>7000) {
    // Existing oversized documents are kept intact if a write cannot be committed atomically.
    if(rows.length)throw new Error('Este registro grande não pode ser atualizado neste teste.');
    const n=Math.ceil(chunks.length/6900);
    const prior=await parts.filter(match,'part',500);
    for(let i=0;i<n;i++){
      const payload_chunk=chunks.slice(i*6900,(i+1)*6900).join('');
      const same=prior.filter(p=>p.part===i);
      if(same.length>1)throw new Error('Fragmento duplicado.');
      if(same[0])await parts.update(same[0].id,{payload_chunk});
      else await parts.create({...match,part:i,payload_chunk});
    }
    payload_json=JSON.stringify({_claudeParts:n});
  }
  if(rows[0]) await docs.update(rows[0].id,{payload_json});
  else await docs.create({...match,payload_json,source:'qbasc-teste'});
  return payload;
}

export function RealStudyGate({children}) {
  const auth=useAuth(), client=useQueryClient();
  const user=auth.user, admin=user?.role==='admin';
  const queryKey = React.useMemo(() => ['qbasc-study', user?.id, admin], [user?.id, admin]);
  const query = useQuery({
    queryKey,
    queryFn: async () => {
      if (admin) return { profile: null, records: await loadRealData() };
      await applySignupDetails();
      return loadPersonalStudy();
    },
    enabled: !!user && typeof window !== 'undefined',
    staleTime: 60000,
    refetchInterval: admin ? false : 60000,
    retry: false,
  });
  const refresh=React.useCallback(async()=>{const result=await query.refetch();if(result.error)throw result.error;},[query.refetch]);
  const cacheStudyDocument=React.useCallback(async (collection,row)=>{
    if (['questoes_excluidas', 'planejamento', 'justificativas', 'curadoria', 'revisao'].includes(collection)) await client.cancelQueries({queryKey,exact:true});
    client.setQueryData(queryKey, before=>{
      if (!before?.records) return before;
      const old = before.records[collection] || [];
      const rows = collection === 'questoes_excluidas' ? [...old.filter(x => x.id !== row.id), row]
        : old.some(x => x.id === row.id) ? old.map(x => x.id === row.id ? row : x) : [...old, row];
      return { ...before, records: { ...before.records, [collection]: rows } };
    });
    return row;
  }, [client, queryKey]);
  const save=React.useCallback(async (collection,id,data)=>{
    if (!user || !collections.includes(collection)) throw new Error('Acesso restrito.');
    const row = admin ? await persist(collection, id, data) : await writePersonalStudy({ data: { collection, id, value: data } });
    return cacheStudyDocument(collection, row);
  }, [admin, cacheStudyDocument, user]);
  const savePersonalQuestionRevision=React.useCallback(async data=>{
    const row = await approvePersonalQuestionEditorial({ data });
    return cacheStudyDocument('curadoria', row);
  }, [cacheStudyDocument]);
  const saveNodeFlashcard=React.useCallback(async data=>{
    const row = await savePersonalNodeFlashcard({ data });
    return cacheStudyDocument('revisao', row);
  }, [cacheStudyDocument]);
  const cacheGanQuestions = React.useCallback(async rows => {
    if (!rows?.length) return;
    await client.cancelQueries({ queryKey, exact: true });
    client.setQueryData(queryKey, before => {
      if (!before?.records) return before;
      const questions = new Map((before.records.questoes || []).map(row => [row.id, row]));
      for (const row of rows) questions.set(row.id, row);
      return { ...before, records: { ...before.records, questoes: [...questions.values()] } };
    });
  }, [client, queryKey]);
  const { profile, records } = query.data || {};
  const model = React.useMemo(() => records ? adaptStudy(records, user, new Date(), {
    examName: admin ? undefined : profile?.exam || 'Meu projeto de estudo',
  }) : null, [records, user, admin, profile?.exam]);
  if(auth.isLoadingAuth)return <Gate title="Verificando acesso ao QBAsc…" detail="Se a verificação não avançar, abra a tela de entrada." action={<a href="/login">Abrir tela de entrada</a>}/>;
  if(auth.authError?.type==='user_not_registered')return <Gate title="Esta conta não tem acesso ao QBAsc" action={<Button onClick={auth.navigateToLogin}>Entrar com outra conta</Button>}/>;
  if(auth.authError)return <Gate title="Falha ao verificar sua conta" detail="Recarregue para iniciar outra verificação ou volte à tela de entrada." action={<><Button onClick={()=>window.location.reload()}>Tentar novamente</Button><Button variant="secondary" onClick={auth.navigateToLogin}>Ir para o login</Button></>}/>;
  if(!user)return <Gate title="Quebrando a Banca" detail="Entre com sua conta para acessar o ambiente de estudo." action={<><Button onClick={auth.navigateToLogin}>Entrar</Button><Button variant="secondary" onClick={()=>window.location.assign('/register')}>Criar conta</Button></>}/>;
  if(query.isError)return <Gate title="Não foi possível carregar seu progresso" detail={query.error?.message || 'Falha ao consultar os dados. Seus registros permanecem preservados.'} action={<Button disabled={query.isFetching} onClick={()=>query.refetch()}>{query.isFetching ? 'Consultando…' : 'Tentar novamente'}</Button>}/>;
  if (!admin && profile && profile.status !== 'active') {
    const suspended = profile.status === 'suspended';
    return <Gate title={suspended ? 'Acesso suspenso' : 'Aguardando ativação'}
      detail={suspended ? 'Fale com a administração para recuperar o acesso.' : 'Sua conta foi cadastrada. O acesso será liberado pela administração.'}
      action={<><Button disabled={query.isFetching} onClick={() => query.refetch()}>Verificar acesso</Button><Button variant="secondary" onClick={auth.logout}>Sair</Button></>} />;
  }
  if(!model)return <Gate title="Carregando seu progresso de estudo…"/>;
  return <RealStudyContext.Provider value={{...model,save,importMap:async data=>cacheStudyDocument('revisao',await importPersonalMap({data})),savePersonalQuestionRevision,saveNodeFlashcard,refresh,cacheGanQuestions,accountId:user.id,logout:auth.logout,isAdmin:admin,architectAccess:canUseArchitect(user, profile),questionEditorialAccess:canReformulateQuestions(user, profile)}}><MapGenerationProvider key={user.id}>{children}</MapGenerationProvider></RealStudyContext.Provider>;
}
function Gate({title,detail,action}) {
  return <main style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:24}}>
    <div style={{maxWidth:480,display:'grid',gap:14,textAlign:'center'}}><h1 style={{font:'var(--type-h1)'}}>{title}</h1>{detail&&<p>{detail}</p>}{action}</div>
  </main>;
}
export function useRealStudy() {
  const data=React.useContext(RealStudyContext);
  if(!data)throw new Error('Ambiente de estudo indisponível.');
  return data;
}