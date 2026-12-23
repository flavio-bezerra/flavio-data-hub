import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';

export default function ExportarGuia({paginas}:{paginas:File[]}){
  const [urls,mostrar]=useState<string[]>([]);
  const [erro,avisar]=useState('');
  const [imprimir,preparar]=useState(false);
  useEffect(()=>{
    const caminhos=paginas.map(p=>URL.createObjectURL(p));mostrar(caminhos);
    return ()=>caminhos.forEach(u=>URL.revokeObjectURL(u));
  },[paginas]);
  useEffect(()=>{
    if(!imprimir)return;
    let ativo=true;
    const fim=()=>preparar(false);
    window.addEventListener('afterprint',fim);
    void Promise.all(Array.from(document.querySelectorAll<HTMLImageElement>('#impressao-guia img'),img=>img.decode())).then(()=>{if(ativo)window.print();}).catch(()=>{if(ativo){fim();avisar('Prefira salvar as imagens neste aparelho.');}});
    return ()=>{ativo=false;window.removeEventListener('afterprint',fim);};
  },[imprimir]);
  return <div className="space-y-4">
    <p>Salve para consultar sem internet. O guia é uma cópia privada, não se atualiza sozinho e pode incluir nomes de passageiros. Compartilhe só com a família.</p>
    <div className="flex flex-wrap gap-2">
      {navigator.canShare?.({files:paginas})&&<Button type="button" onClick={async()=>{
        avisar('');try{await navigator.share({files:paginas,title:'Guia do casamento'});}catch(e){if(!(e instanceof DOMException&&e.name==='AbortError'))avisar('Salve a imagem e compartilhe pela galeria.');}
      }}>Compartilhar</Button>}
      <Button type="button" variant="outline" onClick={()=>preparar(!imprimir)}>{imprimir?'Fechar impressão':'Imprimir ou salvar guia em PDF'}</Button>
    </div>
    {erro&&<p role="alert">{erro}</p>}
    {urls.map((url,i)=><figure key={url} className="mx-auto max-w-sm text-center">
      <a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={url} download={paginas[i].name}>Salvar imagem{urls.length>1?` ${i+1} de ${urls.length}`:''} (PNG)</a>
      <img className="w-full border" src={url} alt="" width={1080} height={1920}/>
    </figure>)}
    {imprimir&&createPortal(<div id="impressao-guia" aria-hidden="true">
      <style>{`#impressao-guia {display:none} @media print { @page{size:A4 portrait;margin:10mm} body > :not(#impressao-guia){display:none!important} #impressao-guia, #impressao-guia img{display:block!important;visibility:visible!important} #impressao-guia img{height:268mm;width:auto;margin:auto} #impressao-guia img+img{break-before:page} }`}</style>
      {urls.map(url=><img key={url} src={url} alt=""/>)}</div>,document.body)}
  </div>;
}
