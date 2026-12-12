"""HTML templates -> JSX (development only), for roles/listing-coordinator.html.

The Listing Coordinator page drew its screens from JavaScript template
literals (`<div>${wfField(...)}</div>`). This reads such a template (or plain
markup), parses it with Python's HTML parser, and writes JSX for the same
tree: placeholders become JSX expressions, inline handlers become calls on h
(the page's handler object), white space follows the browser (runs collapse
to one space; space between inline things is kept as {' '}, space between
blocks is dropped). Used once to write the React source (roles/listing-*.jsx);
the generated files are the source from then on.

    python dev/convert/listing.py      writes the generated parts to stdout files
                                       (see main at the bottom)
"""
import html
import json
import re
from html.parser import HTMLParser

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
INLINE = {'a', 'abbr', 'b', 'bdi', 'bdo', 'br', 'cite', 'code', 'data', 'dfn', 'em', 'i', 'img', 'input', 'kbd', 'label',
          'mark', 'q', 's', 'samp', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'var', 'wbr', 'button', 'select',
          'textarea', 'svg', 'del', 'ins', 'output', 'meter', 'progress', 'font', 'strike', 'tt', 'big', 'nobr'}
NOWS = {'table', 'thead', 'tbody', 'tfoot', 'tr', 'select', 'ul', 'ol', 'dl', 'colgroup'}
RENAME = {'class': 'className', 'for': 'htmlFor', 'tabindex': 'tabIndex', 'maxlength': 'maxLength', 'readonly': 'readOnly',
          'colspan': 'colSpan', 'rowspan': 'rowSpan', 'autocomplete': 'autoComplete', 'contenteditable': 'contentEditable',
          'spellcheck': 'spellCheck', 'viewbox': 'viewBox', 'preserveaspectratio': 'preserveAspectRatio', 'srcset': 'srcSet',
          'crossorigin': 'crossOrigin', 'enctype': 'encType', 'novalidate': 'noValidate', 'inputmode': 'inputMode'}
BOOL = {'hidden', 'disabled', 'multiple', 'required', 'readonly', 'autofocus', 'checked', 'selected', 'download', 'open', 'novalidate'}
EVENTS = {'onclick': 'onClick', 'onchange': 'onChange', 'oninput': 'onInput', 'onkeydown': 'onKeyDown', 'onkeyup': 'onKeyUp',
          'onsubmit': 'onSubmit', 'onmouseover': 'onMouseOver', 'onmouseout': 'onMouseOut', 'ondragover': 'onDragOver',
          'ondrop': 'onDrop', 'onfocus': 'onFocus', 'onblur': 'onBlur'}
KEYWORDS = {'if', 'for', 'while', 'return', 'function', 'typeof', 'switch', 'catch', 'var', 'let', 'const', 'new'}
TOKEN = re.compile('(\\d+)')
# helpers that return an element (block unless listed in INLINE_HELPERS); they get h as their first argument
HELPERS = {'wfField', 'wfSelect', 'wfTextarea', 'wfNav', 'wfDocBtn', 'vaf', 'caCheck', 'caRadio', 'cafPR'}
INLINE_HELPERS = {'wfDocBtn'}
BLOCK = {'div', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'fieldset', 'legend', 'table', 'thead', 'tbody',
         'tr', 'td', 'th', 'form', 'section', 'header', 'footer', 'main', 'aside', 'nav', 'details', 'summary', 'hr', 'pre',
         'blockquote', 'figure', 'dl', 'dt', 'dd'}

camel = lambda s: re.sub(r'-([a-z])', lambda m: m.group(1).upper(), s)


# ── the template literal ──────────────────────────────────
def skip_string(src, i):
    """src[i] is a quote: index after the closing quote (templates: their ${} too)"""
    q = src[i]
    i += 1
    while i < len(src):
        c = src[i]
        if c == '\\':
            i += 2
            continue
        if q == '`' and src.startswith('${', i):
            i = skip_expr(src, i + 2)
            continue
        if c == q:
            return i + 1
        i += 1
    raise ValueError('unclosed string')


def skip_expr(src, i):
    """i is just after ${ : index after the matching }"""
    depth = 0
    while i < len(src):
        c = src[i]
        if c in '\'"`':
            i = skip_string(src, i)
            continue
        if c == '{':
            depth += 1
        elif c == '}':
            if depth == 0:
                return i + 1
            depth -= 1
        i += 1
    raise ValueError('unclosed ${')


def split_template(t):
    """the inside of a template literal → [str | ('x', code)] (str with JS escapes resolved)"""
    parts, buf, i = [], [], 0
    while i < len(t):
        c = t[i]
        if c == '\\':
            n = t[i + 1]
            buf.append({'n': '\n', 't': '\t', '`': '`', '\\': '\\', '$': '$', "'": "'", '"': '"'}.get(n, n))
            i += 2
            continue
        if t.startswith('${', i):
            j = skip_expr(t, i + 2)
            parts.append(''.join(buf)); buf = []
            parts.append(('x', t[i + 2:j - 1].strip()))
            i = j
            continue
        buf.append(c)
        i += 1
    parts.append(''.join(buf))
    return [p for p in parts if p != '']


def function_template(src, name):
    """the template a `function name() { return `...`; }` returns"""
    m = re.search(r'function ' + re.escape(name) + r'\s*\([^)]*\)\s*\{\s*return\s*`', src)
    if not m:
        raise ValueError('no template function ' + name)
    start = m.end() - 1
    end = skip_string(src, start)
    return src[start + 1:end - 1]


# ── the tree ──────────────────────────────────────────────
class Node:
    def __init__(self, tag, attrs=None, parent=None):
        self.tag, self.attrs, self.kids, self.parent = tag, attrs or [], [], parent


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node('#root')
        self.cur = self.root

    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs, self.cur)
        self.cur.kids.append(n)
        if tag not in VOID:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        self.cur.kids.append(Node(tag, attrs, self.cur))

    def handle_endtag(self, tag):
        n = self.cur
        while n is not self.root and n.tag != tag:
            n = n.parent
        if n is self.root:
            return   # a stray end tag
        self.cur = n.parent

    def handle_data(self, data):
        self.cur.kids.append(data)

    def handle_comment(self, data):
        pass


def parse(markup):
    t = Tree()
    t.feed(markup)
    t.close()
    return t.root


# ── JSX ───────────────────────────────────────────────────
class Ctx:
    def __init__(self, exprs, h='h', warn=None):
        self.exprs, self.h, self.warn = exprs, h, warn if warn is not None else []


def jstr(s):
    """a JS string literal, in single quotes"""
    body = json.dumps(s, ensure_ascii=False)[1:-1].replace('\\"', '"').replace("'", "\\'")
    return "'" + body + "'"


# placeholders the caller put in for a whole piece of markup: code → (JSX, 'block' | 'inline')
SPECIAL = {}


def nested(code):
    """`cond ? `T` : ''` → ('cond', cond, T);  `xs.map(v => `T`).join('')` → ('map', xs, v, T)"""
    m = re.match(r'(.+?)\s*\?\s*`', code, re.S)
    if m:
        start = m.end() - 1
        try:
            end = skip_string(code, start)
        except ValueError:
            end = -1
        if end > 0 and re.fullmatch(r"\s*:\s*(''|\"\")\s*", code[end:]):
            return ('cond', m.group(1).strip(), code[start + 1:end - 1])
    m = re.match(r'(.+?)\.map\(\(?(\w+)(?:,\s*(\w+))?\)?\s*=>\s*`', code, re.S)
    if m:
        start = m.end() - 1
        end = skip_string(code, start)
        if re.fullmatch(r"\s*\)\.join\((''|\"\")\)\s*", code[end:]):
            return ('map', m.group(1).strip(), m.group(2), m.group(3), code[start + 1:end - 1])
    return None


def nested_jsx(code, ctx):
    n = nested(code)
    inner, warn = to_jsx(split_template(n[-1]), depth=0, h=ctx.h)
    ctx.warn.extend(warn)
    inner = inner.strip()
    if n[0] == 'cond':
        return '{' + n[1] + ' ? (<>' + inner + '</>) : null}'
    idx = n[3] or 'i'
    return '{' + n[1] + '.map((' + n[2] + ', ' + idx + ') => <Fragment key={' + idx + '}>' + inner + '</Fragment>)}'


def expr_kind(code):
    if code in SPECIAL:
        return SPECIAL[code][1]
    if nested(code):
        return 'block'
    m = re.match(r'(\w+)\(', code)
    if m and m.group(1) in HELPERS and code.endswith(')'):
        return 'inline' if m.group(1) in INLINE_HELPERS else 'block'
    return 'scalar'


def helper_call(code, ctx):
    m = re.match(r'(\w+)\(', code)
    inner = code[m.end():-1].strip()
    return m.group(1) + '(' + ctx.h + (', ' + inner if inner else '') + ')'


def scalar(code, ctx):
    m = re.fullmatch(r'esc\((.*)\)', code, re.S)
    if m:
        return m.group(1)
    if re.search(r"['\"`][^'\"`]*[&<][^'\"`]*['\"`]", code):
        ctx.warn.append('check (HTML in a string): ' + code[:120])
    return code


def is_ws(k):
    return isinstance(k, str) and not TOKEN.sub('x', k).strip() and not TOKEN.search(k)


def inline_kid(k, ctx):
    if isinstance(k, str):
        return True
    return k.tag in INLINE or k.tag not in BLOCK


def text_run(text, ctx, pre):
    """text with scalar tokens → one JSX child (a single string, as the plain DOM had one text node)"""
    pieces = TOKEN.split(text)
    lit, exprs = [], []
    for i, p in enumerate(pieces):
        if i % 2:
            exprs.append(scalar(ctx.exprs[int(p)], ctx))
            lit.append(None)
        else:
            lit.append(p if pre else re.sub(r'[ \t\n\r\f]+', ' ', p))
    if not exprs:
        t = lit[0]
        if not t:
            return ''
        if re.fullmatch(r'[^{}<>&\n\r\t"]+', t) and t == t.strip() and '  ' not in t:
            return t
        return '{' + jstr(t) + '}'
    out, e = [], iter(exprs)
    for p in lit:
        out.append('${' + next(e) + '}' if p is None else p.replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${'))
    s = ''.join(out)
    m = re.fullmatch(r'\$\{(.*)\}', s, re.S)
    if m and '${' not in m.group(1):
        return '{' + m.group(1) + '}'
    return '{`' + s + '`}'


def attr_value(v, ctx):
    """an attribute value with tokens → JSX attribute source"""
    if not TOKEN.search(v):
        return '{' + jstr(v) + '}' if re.search(r'["&\n\\{}]', v) else '"' + v + '"'
    pieces = TOKEN.split(v)
    if len(pieces) == 3 and pieces[0] == '' and pieces[2] == '':
        return '{' + scalar(ctx.exprs[int(pieces[1])], ctx) + '}'
    out = []
    for i, p in enumerate(pieces):
        out.append('${' + scalar(ctx.exprs[int(p)], ctx) + '}' if i % 2 else p.replace('`', '\\`'))
    return '{`' + ''.join(out) + '`}'


def style_object(css, ctx):
    out = []
    for decl in re.split(r';(?![^(]*\))', css):
        if ':' not in decl:
            continue
        k, v = decl.split(':', 1)
        k, v = k.strip(), v.strip()
        if not k:
            continue
        if not k.startswith('--'):
            k = camel(k.lower().lstrip('-')) if not k.startswith('-ms-') else camel(k[1:].lower())
        if TOKEN.search(v):
            val = attr_value(v, ctx)[1:-1]
        else:
            val = jstr(v)
        out.append((k if re.fullmatch(r'[A-Za-z_]\w*', k) else jstr(k)) + ': ' + val)
    return '{ ' + ', '.join(out) + ' }'


def handler_code(code, ctx):
    def sub(m):
        return '(' + ctx.exprs[int(m.group(1))] + ')'
    code = re.sub("'(\\d+)'", sub, code)
    code = TOKEN.sub(sub, code)
    code = re.sub(r'\bthis\b', 'event.currentTarget', code)
    code = re.sub(r'(^|[^.\w$])([A-Za-z_$][\w$]*)(\s*\()',
                  lambda m: m.group(0) if m.group(2) in KEYWORDS else m.group(1) + ctx.h + '.' + m.group(2) + m.group(3), code)
    code = code.strip()
    if code == 'return false':
        return '(event) => { event.preventDefault(); }'
    return '(event) => { ' + code + (';' if not code.endswith(';') else '') + ' }'


def props(n, ctx, svg):
    out = []
    tag = n.tag
    sel_default = None
    for name, v in n.attrs:
        v = '' if v is None else v
        if name in EVENTS:
            out.append(EVENTS[name] + '={' + handler_code(v, ctx) + '}')
            continue
        if name.startswith('on'):
            raise ValueError('no React name for ' + name)
        if name == 'style':
            out.append('style={' + style_object(v, ctx) + '}')
            continue
        if name == 'value' and tag in ('input', 'select') and dict(n.attrs).get('type') not in ('checkbox', 'radio'):
            out.append('defaultValue=' + attr_value(v, ctx))
            continue
        if name == 'checked' and tag == 'input':
            out.append('defaultChecked')
            continue
        if name == 'selected' and tag == 'option':
            continue
        if name == 'contenteditable':
            out.append('contentEditable=' + attr_value(v, ctx) + ' suppressContentEditableWarning')
            continue
        if name in BOOL and not svg:
            out.append(RENAME.get(name, name))
            continue
        if name.startswith('data-') or name.startswith('aria-'):
            out.append(name + '=' + attr_value(v, ctx))
            continue
        key = RENAME.get(name, camel(name) if svg and '-' in name else name)
        out.append(key + '=' + attr_value(v, ctx))
    if tag == 'select':
        for o in n.kids:
            if isinstance(o, Node) and o.tag == 'option' and any(a == 'selected' for a, _ in o.attrs):
                val = dict(o.attrs).get('value')
                sel_default = val if val is not None else ''.join(k for k in o.kids if isinstance(k, str))
        if sel_default is not None:
            out.append('defaultValue=' + attr_value(sel_default, ctx))
    return out


def element(n, ctx, depth, svg=False, pre=False):
    tag = n.tag
    svg = svg or tag == 'svg'
    cls = dict(n.attrs).get('class', '') or ''
    pre = pre or tag in ('pre', 'textarea') or 'prompt' in cls.split()
    p = props(n, ctx, svg)
    open_ = '<' + tag + (' ' + ' '.join(p) if p else '')
    if tag in VOID:
        return open_ + ' />'
    if tag == 'textarea':
        t = ''.join(k for k in n.kids if isinstance(k, str))
        if t.startswith('\n'):
            t = t[1:]
        return open_ + (' defaultValue=' + attr_value(t, ctx) if t else '') + '></textarea>'
    body = children(n, ctx, depth, svg, pre)
    if not body and svg and tag != 'svg':
        return open_ + ' />'
    return open_ + '>' + body + '</' + tag + '>'


def split_tokens(kids, ctx):
    """text with element tokens → separate items ('e', code)"""
    out = []
    for k in kids:
        if isinstance(k, str):
            pieces = TOKEN.split(k)
            for i, p in enumerate(pieces):
                if i % 2:
                    code = ctx.exprs[int(p)]
                    kind = expr_kind(code)
                    if kind == 'scalar':
                        tok = '' + p + ''
                        if out and isinstance(out[-1], str):
                            out[-1] += tok
                        else:
                            out.append(tok)
                    else:
                        out.append(('e', code, kind))
                elif p:
                    if out and isinstance(out[-1], str):
                        out[-1] += p
                    else:
                        out.append(p)
        else:
            out.append(k)
    return out


def blockish(k):
    if isinstance(k, tuple):
        return k[2] == 'block'
    if isinstance(k, str):
        return False
    return k.tag in BLOCK


def children(n, ctx, depth, svg=False, pre=False):
    kids = split_tokens(n.kids, ctx)
    def ws(k):
        return isinstance(k, str) and not k.strip(' \t\n\r\f')
    inline_parent = n.tag in INLINE and n.tag not in ('select',)
    all_block = all(ws(k) or blockish(k) for k in kids)
    pad = '  ' * (depth + 1)
    items = []
    for i, k in enumerate(kids):
        if isinstance(k, tuple):
            if k[1] in SPECIAL:
                items.append(SPECIAL[k[1]][0])
            elif nested(k[1]):
                items.append(nested_jsx(k[1], ctx))
            else:
                items.append('{' + helper_call(k[1], ctx) + '}')
        elif isinstance(k, str):
            if ws(k) and not pre:
                if n.tag in NOWS or svg:
                    continue
                a = kids[i - 1] if i > 0 else None
                b = kids[i + 1] if i + 1 < len(kids) else None
                if a is None or b is None:
                    if inline_parent and (a is not None or b is not None):
                        items.append("{' '}")
                    continue
                if blockish(a) and blockish(b):
                    continue
                items.append("{' '}")
            else:
                items.append(text_run(k, ctx, pre))
        else:
            items.append(element(k, ctx, depth + 1, svg, pre))
    items = [x for x in items if x]
    if n.tag == '#frag':
        ctx.roots = len([x for x in items if x != "{' '}"])
    if all_block and not pre and items and all(x != "{' '}" for x in items):
        return '\n' + '\n'.join(pad + x for x in items) + '\n' + '  ' * depth
    return ''.join(items)


def to_jsx(markup_parts, ctx_warn=None, depth=1, h='h'):
    """[str | ('x', code)] → JSX (the elements of the template, as children of a fragment when several)"""
    exprs, buf = [], []
    for p in markup_parts:
        if isinstance(p, tuple):
            buf.append('' + str(len(exprs)) + '')
            exprs.append(p[1])
        else:
            buf.append(p)
    ctx = Ctx(exprs, h, ctx_warn)
    root = parse(''.join(buf))
    root.tag = '#frag'
    body = children(root, ctx, depth)
    if getattr(ctx, 'roots', 1) > 1 and depth > 0:
        pad = '  ' * depth
        body = '\n' + pad + '<>' + body.replace('\n', '\n  ').rstrip() + '\n' + pad + '</>\n' + '  ' * (depth - 1)
    return body, ctx.warn


EMAIL = re.compile(r'<textarea id="(?P<id>[\w-]+)" data-role="(?P<role>\w+)" data-scenario="(?P<sc>[\w-]+)" placeholder="(?P<ph>[^"]*)"></textarea>\s*'
                   r'<div style="margin-top:10px"><button class="btn sm" id="(?P=id)-btn" onclick="SCApp\.submitEmailStep\(\{(?P<args>[^}]*)\}\)">Submit for grading</button></div>\s*'
                   r'<div id="(?P=id)-status" class="small" style="margin-top:6px"></div>')


def special(template):
    """the case emails, the final score and the Virginia price decision → components"""
    def email(m):
        args = {k: v.strip("'") for k, v in re.findall(r"(\w+):('[^']*'|[^,]+)", m.group('args'))}
        assert args['textareaId'] == m.group('id') and args['scenarioId'] == m.group('sc') and args['role'] == m.group('role')
        code = '__special' + str(len(SPECIAL))
        SPECIAL[code] = ('<EmailStep id="' + m.group('id') + '" role="' + m.group('role') + '" scenario="' + m.group('sc') + '" prompt=' +
                         jstr(args['scenarioPrompt']).join('{}') + ' placeholder=' + jstr(html.unescape(m.group('ph'))).join('{}') +
                         ' maxScore={' + args['maxScore'] + '} />', 'block')
        return '${' + code + '}'
    t = EMAIL.sub(email, template)
    for div, jsx in (('<div id="wf-eval-container"></div>', '<FinalScore h={h} />'),
                     ('<div id="wf-val-price-decision"></div>', '<ValPriceDecision h={h} />')):
        if div in t:
            code = '__special' + str(len(SPECIAL))
            SPECIAL[code] = (jsx, 'block')
            t = t.replace(div, '${' + code + '}')
    return t


def component(src, fn, cname):
    body, warn = to_jsx(split_template(special(function_template(src, fn))), depth=1)
    for w in warn:
        print('WARN', fn, w)
    return 'export function ' + cname + '({ h }) {\n  return (' + body.rstrip() + '\n  );\n}\n'


if __name__ == '__main__':
    import os
    import sys
    here = os.path.dirname(os.path.abspath(__file__))
    root = os.path.normpath(os.path.join(here, '..', '..', '..'))
    src = open(os.path.join(root, 'roles', 'listing-coordinator.html'), encoding='utf-8').read()
    out = os.path.join(root, 'app', 'src', 'pages', 'user', 'roles')
    sys.stdout.reconfigure(encoding='utf-8')
    if len(sys.argv) > 1 and sys.argv[1] == '--tpl':
        # the first template literal after a marker (e.g. "result.innerHTML = `<div class=\"tax-record-card")
        i = src.index(sys.argv[2])
        start = src.index('`', i)
        body, warn = to_jsx(split_template(src[start + 1:skip_string(src, start) - 1]), depth=2)
        print(body)
        for w in warn:
            print('WARN', w)
        sys.exit()
    if len(sys.argv) > 1 and sys.argv[1] == '--forms':
        FORMS = {
            'listing-form-txny.jsx': ('Texas and New York MLS form sections (vaStatus, vaProperty, vaFeatures, tx* and ny*)',
                                      ['vaStatus', 'vaProperty', 'vaFeatures', 'txAgent', 'txLocation', 'txMarketing', 'txFinancial',
                                       'nyAgent', 'nyLocation', 'nyMarketing', 'nyFinancial']),
            'listing-form-ca.jsx': ('California (CRMLS) MLS form sections (caAddress to caAdu)',
                                    ['caAddress', 'caLocation', 'caStructure', 'caLand', 'caInterior', 'caExterior', 'caRemarks',
                                     'caParking', 'caCommunity', 'caAdu']),
        }
        for fname, (what, fns) in FORMS.items():
            parts = [component(src, fn, fn[0].upper() + fn[1:]) for fn in fns]
            used = [n for n in ['vaf', 'caRadio', 'caCheck', 'cafPR'] if re.search(r'\{' + n + r'\(', ''.join(parts))]
            head = ('/* The Listing Coordinator ' + what + ',\n'
                    '   of roles/listing-coordinator.html. Generated once by dev/convert/listing.py; edit this file. */\n'
                    "import { " + ', '.join(used) + " } from './listing-fields.jsx';\n\n")
            text = head + '\n'.join(parts)
            open(os.path.join(out, fname), 'w', encoding='utf-8', newline='\n').write(text)
            print(fname, text.count('\n'), 'lines')
        sys.exit()
    if len(sys.argv) > 1 and sys.argv[1] == '--lines':
        # plain markup of the page, lines a..b
        lines = src.split('\n')[int(sys.argv[2]) - 1:int(sys.argv[3])]
        body, warn = to_jsx(['\n'.join(lines)], depth=int(sys.argv[4]) if len(sys.argv) > 4 else 2)
        sys.stdout.reconfigure(encoding='utf-8')
        print(body)
        for w in warn:
            print('WARN', w)
        sys.exit()
    if len(sys.argv) > 1:
        for name in sys.argv[1:]:
            print(component(src, name, name[0].upper() + name[1:]))
        sys.exit()
    CASES = [('ca', 'caStep', 'California: 139 S Edinburgh Ave, Beverly Grove'), ('tx', 'txlStep', 'Texas: 2931 McDonough Way, Katy'),
             ('va', 'valStep', 'Virginia: 4232 Maplehurst Road, Virginia Beach'), ('ny', 'nylStep', 'New York: 15 Braintree Crescent, Penfield')]
    for key, prefix, title in CASES:
        parts = [component(src, prefix + str(i), prefix[0].upper() + prefix[1:] + str(i)) for i in range(8)]
        used = [n for n in ['wfNav', 'wfField', 'wfSelect', 'wfTextarea', 'wfDocBtn', 'FinalScore', 'ValPriceDecision']
                if re.search(r'[{<]' + n + r'\b', ''.join(parts))]
        head = ('/* The Listing Coordinator case of ' + title + ': its eight steps (' + prefix + '0 to ' + prefix + '7\n'
                '   of roles/listing-coordinator.html). Generated once by dev/convert/listing.py; edit this file. */\n'
                "import { EmailStep } from './engine.jsx';\n"
                "import { " + ', '.join(used) + " } from './listing-wf.jsx';\n\n")
        names = [prefix[0].upper() + prefix[1:] + str(i) for i in range(8)]
        text = head + '\n'.join(parts) + '\nexport const ' + key.upper() + '_STEPS = [' + ', '.join(names) + '];\n'
        open(os.path.join(out, 'listing-case-' + key + '.jsx'), 'w', encoding='utf-8', newline='\n').write(text)
        print(key, text.count('\n'), 'lines')
