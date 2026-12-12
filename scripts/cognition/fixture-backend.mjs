// Synthetic local Base44 HTTP boundary; no outward requests. Never point it at a real app.
import { createServer } from 'node:http';
import { URL } from 'node:url';
import process from 'node:process';
import console from 'node:console';
import { examples, fakeStore, fixtureModel, testTopics } from '../../tests/fixtures/cognition.mjs';

const { rows, entity } = fakeStore();
const rejected = [];
const planWriteAttempts = [];
const users = Object.fromEntries(['a','b'].map(x=>[x,{ id:'cognition-fixture-'+x,
  full_name:'Conta fictícia '+x.toUpperCase(), role:x==='b' ? 'user' : 'admin', email:'ficticio-'+x+'@example.invalid' }]));
const before = [{id:'preservar-meta', topicId:'lg-2', topico:'lg-2', data:'2026-12-12',
  tipo:'revisao', titulo:'Meta sintética preservada', status:'planejada', minutos:45, materia:'Linguística'}];
const docs = {
  planejamento: before,
  edital: testTopics.map(t=>({ id:t.id, sigla:t.subjectId, materia:t.subject, num:t.id.replace(/^[a-z]+-/,'').replaceAll('-','.'), titulo:t.title })),
  materiais: Object.entries(examples).map(([id, val])=>({ id:'material-'+id, titulo:'Texto sintético de '+id,
    topicos:[id], referenceText:val.text })),
  questoes: [{
    id:'fixture-item-lg-2', topico:'lg-2', enunciado:'Item inédito sintético para gerar sinal no ranking.', gabarito:'C',
  }],
};

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const send = (code, value) => { res.writeHead(code, { 'content-type':'application/json' }); res.end(JSON.stringify(value)); };
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = chunks.length ? JSON.parse(chunks.join('')) : {};
  const auth = req.headers.authorization;
  const actor = users[auth?.replace('Bearer cognition-user-','')];
  const service = auth === 'Bearer cognition-service';
  const query = JSON.parse(url.searchParams.get('q') || '{}');
  const limit = Number(url.searchParams.get('limit') || 200);
  const skip = Number(url.searchParams.get('skip') || 0);
  try {
    if (url.pathname === '/fixture-invariants') return send(200, { rejected, planWriteAttempts, grade: docs.planejamento, rows });
    if (url.pathname.endsWith('/entities/User/me')) return send(actor ? 200 : 401, actor || { message:'Unauthorized' });
    if (url.pathname.endsWith('/entities/ClaudeDocument') && req.method==='GET' && (actor || service)) {
      const collections = query.collection==='qbasc-contas' && service
        ? [{ id:users.b.id, status:'active', architectEnabled:true }]
        : query.collection?.startsWith('qbasc-conta:' + users.b.id + ':') && service
          ? docs[query.collection.split(':').at(-1)]
          : docs[query.collection];
      const matches = (collections || []).filter(d => !query.legacy_id || query.legacy_id===d.id);
      return send(200, matches.slice(skip,skip+limit).map(d=>({ id:d.id, collection:query.collection,
        legacy_id:d.id, payload_json:JSON.stringify(d) })));
    }
    if (url.pathname.endsWith('/entities/CognitionEvidence')) {
      if (!service) return send(403,{message:'Direct entity access is denied'});
      if (req.method === 'GET') return send(200, await entity.filter(query,url.searchParams.get('sort') || 'id',limit,skip));
      if (req.method === 'POST') return send(200, await entity.create(body));
    }
    if (url.pathname.endsWith('/Core/InvokeLLM') && service) return send(200, fixtureModel(body.prompt));
    if (/\/analytics\/track\/batch|\/app-logs\//.test(url.pathname)) return send(200,{});
    if (req.method!=='GET') {
      const target = [req.method, url.pathname, body.collection ?? null];
      if (String(body.collection || '').endsWith('planejamento') || url.pathname.endsWith('/preservar-meta')) planWriteAttempts.push(target);
      rejected.push(target);
    }
    return send(404,{ message:'Fixture endpoint not mapped: '+url.pathname });
  } catch(error) {
    console.error(error);
    return send(500,{message:error.message});
  }
}).listen(Number(process.env.COGNITION_MOCK_PORT || 4194),'127.0.0.1');
