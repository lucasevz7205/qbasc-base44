#!/usr/bin/env python3
"""Valida e finaliza o complemento de contratação direta (Aula 08 / 10.1 do Estratégia).

Uso:
  python3 -I validar_contratacao_direta.py --mapa mapa.json --cartoes cartoes.json --itens itens.json \
      --paginas aula08.paginas.txt [--fix] [--min-total 5] [--parcial]

Regras conferidas
- Fonte literal: cada `cit` (nó), `citacao` (cartão) e `evidencia` (item) precisa aparecer, palavra por palavra,
  em UMA página do arquivo de páginas (normalizado: caixa, espaços, aspas, espaço antes de pontuação).
  Trechos separados por [...] ou … são conferidos um a um.
- Campos obrigatórios, ids únicos, `origem` = "inédito Claude", gabarito C/E coerente com o mecanismo (V* = C, F* = E).
- Cobertura (Lucas, 26/11/2026): cada nó precisa de pelo menos 5 itens somados entre cartões e itens C/E.
- Com --fix: grava `fonte`/`ref` (página localizada pela citação) e compõe `enunciado` (contexto + comando + assertiva).
- Com --parcial: não cobra a cobertura por nó (usado durante a autoria).
O arquivo de páginas é material de terceiros e não faz parte do repositório."""
import argparse, json, re, sys, unicodedata


def norm(s):
    s = unicodedata.normalize('NFKC', s)
    s = s.replace('­', '').replace('“', '"').replace('”', '"').replace('‘', "'").replace('’', "'")
    s = re.sub(r'-\s*\n\s*', '', s)
    s = re.sub(r'\s+', ' ', s).strip().lower()
    s = re.sub(r'\s+([,.;:)!?])', r'\1', s)
    s = re.sub(r'\(\s+', '(', s)
    return s


def load_pages(path):
    t = open(path, encoding='utf-8').read()
    pages = {}
    for m in re.finditer(r'=== PÁGINA (\d+) ===\n(.*?)(?=\n=== PÁGINA \d+ ===|\Z)', t, re.S):
        pages[int(m.group(1))] = norm(m.group(2))
    return pages


def segs(quote):
    out = []
    for seg in re.split(r'\[\.\.\.\]|\.\.\.|…', quote or ''):
        seg = norm(seg).strip(' .,;:"')
        if len(seg) >= 12:
            out.append(seg)
    return out


def locate(quote, pages):
    """Devolve (páginas onde TODOS os trechos aparecem, lista de trechos não literais)."""
    ss = segs(quote)
    if not ss:
        return [], ['citação vazia ou curta']
    cands = None
    bad = []
    for seg in ss:
        ps = {p for p, tx in pages.items() if seg in tx}
        if not ps:
            bad.append(seg[:90])
        else:
            cands = ps if cands is None else (cands & ps)
    if bad:
        return [], bad
    return sorted(cands or []), ([] if cands else ['trechos em páginas diferentes'])


def walk(nodes, out):
    for n in nodes:
        out.append(n)
        walk(n.get('f', []) or [], out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mapa', required=True)
    ap.add_argument('--cartoes')
    ap.add_argument('--itens')
    ap.add_argument('--paginas', required=True)
    ap.add_argument('--fix', action='store_true')
    ap.add_argument('--min-total', type=int, default=5)
    ap.add_argument('--parcial', action='store_true')
    a = ap.parse_args()
    pages = load_pages(a.paginas)
    errs, warns = [], []
    mapa = json.load(open(a.mapa, encoding='utf-8'))
    cartoes = json.load(open(a.cartoes, encoding='utf-8')) if a.cartoes else []
    itens = json.load(open(a.itens, encoding='utf-8')) if a.itens else []
    nodes = []
    walk(mapa.get('ramos', []), nodes)
    ids = {n['id'] for n in nodes}
    for n in nodes:
        w = f'nó {n.get("id")}'
        x = n.get('x') or {}
        for k in ('e', 'src', 'cit'):
            if not x.get(k):
                errs.append(f'{w}: sem x.{k}')
        ps, bad = locate(x.get('cit', ''), pages)
        for b in bad:
            errs.append(f'{w}: cit não literal: "{b}"')
    per = {}
    pc = {}
    pq = {}
    seen = set()
    nc = ne = 0
    for it in itens:
        w = f'item {it.get("id")}'
        for k in ('id', 'no', 'comando', 'assertiva', 'gabarito', 'comentario', 'origem', 'mecanismo', 'evidencia', 'vacina', 'tema'):
            if not it.get(k):
                errs.append(f'{w}: sem {k}')
        if it.get('id') in seen:
            errs.append(f'{w}: id duplicado')
        seen.add(it.get('id'))
        g = it.get('gabarito')
        if g not in ('C', 'E'):
            errs.append(f'{w}: gabarito inválido')
        nc += g == 'C'
        ne += g == 'E'
        if it.get('origem') != 'inédito Claude':
            errs.append(f'{w}: origem deve ser "inédito Claude"')
        if it.get('no') not in ids:
            errs.append(f'{w}: nó inexistente {it.get("no")}')
        per[it.get('no')] = per.get(it.get('no'), 0) + 1
        pq[it.get('no')] = pq.get(it.get('no'), 0) + 1
        m = it.get('mecanismo', '')
        if not re.match(r'^(F([1-9]|10)|V[0-4])$', m):
            errs.append(f'{w}: mecanismo inválido {m}')
        elif (m[0] == 'V') != (g == 'C'):
            errs.append(f'{w}: mecanismo {m} incompatível com gabarito {g}')
        txt = ' '.join(str(it.get(k, '')) for k in ('contexto', 'comando', 'assertiva'))
        if re.search(r'\b(Logo|Portanto|Conclui-se|Com base nesse)\b', it.get('assertiva', '')):
            errs.append(f'{w}: conclusão genérica na assertiva')
        if re.search(r'art\.?\s*\d+', it.get('assertiva', ''), re.I):
            warns.append(f'{w}: artigo citado na assertiva (a fonte pode entregar o erro)')
        if len((it.get('assertiva') or '').split()) < 14:
            warns.append(f'{w}: assertiva com menos de 14 palavras')
        ps, bad = locate(it.get('evidencia', ''), pages)
        for b in bad:
            errs.append(f'{w}: evidência não literal: "{b}"')
        if a.fix and ps:
            it['ref'] = f'Estratégia, Aula 08, p. {ps[0]}'
        if a.fix:
            it['enunciado'] = '\n'.join(s.strip() for s in (it.get('contexto'), it.get('comando'), it.get('assertiva')) if s and s.strip())
            it['trechoDecisivo'] = it.get('evidencia', '')
        if not it.get('ref') and not a.fix:
            errs.append(f'{w}: sem ref')
    cseen = set()
    for cd in cartoes:
        w = f'cartão {cd.get("id")}'
        for k in ('id', 'no', 'pergunta', 'resposta', 'citacao', 'tipo', 'tema'):
            if not cd.get(k):
                errs.append(f'{w}: sem {k}')
        if cd.get('id') in cseen:
            errs.append(f'{w}: id duplicado')
        cseen.add(cd.get('id'))
        if cd.get('no') not in ids:
            errs.append(f'{w}: nó inexistente {cd.get("no")}')
        per[cd.get('no')] = per.get(cd.get('no'), 0) + 1
        pc[cd.get('no')] = pc.get(cd.get('no'), 0) + 1
        r = cd.get('resposta')
        if not isinstance(r, list) or not 1 <= len(r) <= 3:
            errs.append(f'{w}: resposta deve ser lista de 1 a 3')
        if cd.get('tipo') not in ('factual', 'contraste', 'aplicacao', 'lacuna'):
            errs.append(f'{w}: tipo inválido {cd.get("tipo")}')
        if cd.get('origem') != 'inédito Claude':
            errs.append(f'{w}: origem deve ser "inédito Claude"')
        p = cd.get('pergunta', '')
        if re.match(r'\s*(Qual artigo|Em qual artigo|O que a banca)', p, re.I):
            errs.append(f'{w}: pergunta proibida')
        if re.search(r'\b(neste nó|nesta aula|na aula acima|conforme o mapa|no mapa)\b', p, re.I):
            errs.append(f'{w}: metalinguagem na frente')
        if re.match(r'\s*(é|são|existe|pode|deve|há)\b[^?]*\?$', p, re.I) and len(p) < 70:
            warns.append(f'{w}: possível pergunta de sim/não')
        ps, bad = locate(cd.get('citacao', ''), pages)
        for b in bad:
            errs.append(f'{w}: citação não literal: "{b}"')
        if a.fix and ps:
            cd['fonte'] = f'Estratégia, Aula 08, p. {ps[0]}'
        if not cd.get('fonte') and not a.fix:
            errs.append(f'{w}: sem fonte')
    if not a.parcial:
        for n in nodes:
            i = n['id']
            t = per.get(i, 0)
            if t < a.min_total:
                errs.append(f'nó {i}: apenas {t} itens somados (mínimo {a.min_total}); nó não validado')
    for i in sorted(ids):
        if (pc.get(i, 0) and not pq.get(i, 0)) or (pq.get(i, 0) and not pc.get(i, 0)):
            warns.append(f'nó {i}: só {"cartões" if pc.get(i) else "itens"}')
    print(f'{len(nodes)} nós, {len(cartoes)} cartões, {len(itens)} itens ({nc}C/{ne}E)')
    for w in warns:
        print('AVISO', w)
    for e in errs:
        print('ERRO ', e)
    if a.fix and not errs:
        if a.cartoes:
            json.dump(cartoes, open(a.cartoes, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        if a.itens:
            json.dump(itens, open(a.itens, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('campos fonte/ref/enunciado gravados')
    print('RESULTADO:', 'APROVADO' if not errs else f'REPROVADO ({len(errs)} erros)')
    return 0 if not errs else 1


if __name__ == '__main__':
    sys.exit(main())
