import {readFile,writeFile,mkdir} from 'node:fs/promises';
function build(index,demo){
  const embedded=JSON.stringify(demo).replaceAll('<','\\u003c');
  const swap=(s,a,b)=>{if(!s.includes(a))throw Error('Monitor markup changed: '+a);return s.replace(a,b)};
  let html=index;
  html=swap(html,'href="/demo"','href="#"');
  html=swap(html,' src="/demo"','');
  html=swap(html,'const frame = document.querySelector','const embeddedDemo = '+embedded+';\nlet current = null, demoObjectUrl = null;\nconst frame = document.querySelector');
  html=swap(html,'function openPreview(url) {','function showDemo(){\n current=null; frame.setAttribute("sandbox","allow-scripts allow-forms"); frame.removeAttribute("src"); frame.srcdoc=embeddedDemo; if(demoObjectUrl) URL.revokeObjectURL(demoObjectUrl); demoObjectUrl=URL.createObjectURL(new Blob([embeddedDemo],{type:"text/html;charset=utf-8"})); external.href=demoObjectUrl; status.textContent="内蔵デモ（オフライン）：入力・保存・履歴遷移を試せます。再読み込みで履歴は消えます。";\n}\nfunction openPreview(url) {\n current=url; frame.removeAttribute("srcdoc"); frame.setAttribute("sandbox","allow-scripts allow-forms allow-same-origin");');
  html=swap(html,"const url = new URL(urlInput.value);","let url; try { url = new URL(urlInput.value); } catch { status.textContent = '正しいローカルURLを入力してください。'; return; }");
  html=swap(html,"if (url.port === location.port)","if (location.protocol !== 'file:' && url.origin === location.origin)");
  html=swap(html,"() => openPreview('/demo')","showDemo");
  html=swap(html,"() => { frame.src = frame.src; }","() => { if(current) openPreview(current); else showDemo(); }");
  html=swap(html,"</script>","showDemo();\n</script>");
  return html;
}
const here=new URL('../',import.meta.url); const source=await readFile(new URL('index.html',here),'utf8'); const demo=await readFile(new URL('demo.html',here),'utf8'); await mkdir(new URL('demo/',here),{recursive:true}); await writeFile(new URL('demo/index.html',here),build(source,demo)); console.log('Generated demo/index.html');
