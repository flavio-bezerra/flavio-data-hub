import { useEffect, useState } from 'react';
import { casamento } from '../casamento/conteudo';
import ExportarGuia from './ExportarGuia';

export default function CartaoDoCasamento({familia,linhas,gerado}:{familia:string;linhas:string[];gerado:string}){
  const [paginas,mostrar]=useState<File[]>([]);
  const [erro,falhar]=useState(false);
  useEffect(()=>{
    let ativo=true;
    async function preparar(){
      const flores=new Image(),selo=new Image();
      flores.src='/rebranding/mobile/abertura.webp';selo.src='/monograma-vf.png';
      const fonte='"EB Garamond Local", Georgia, serif';
      const assinatura='100px "Sloop Three", serif';
      await Promise.all([flores.decode(),selo.decode(),document.fonts.load(`48px ${fonte}`),document.fonts.load(assinatura)]);
      const tela=document.createElement('canvas');tela.width=1080;tela.height=1920;
      const ctx=tela.getContext('2d');if(!ctx)throw Error();
      const azul='#34506a',verde='#334f42';
      const quebrar=(texto:string,tamanho:number)=>{
        ctx.font=`${tamanho}px ${fonte}`;
        const partes:string[]=[];
        for(const paragrafo of texto.split('\n')){
          let linha='';
          for(const palavra of paragrafo.split(/\s+/)){
            const proxima=linha?linha+' '+palavra:palavra;
            if(ctx.measureText(proxima).width<=840){linha=proxima;continue;}
            if(linha)partes.push(linha);linha='';
            for(const letra of palavra){
              if(ctx.measureText(linha+letra).width>840){partes.push(linha);linha='';}
              linha+=letra;
            }
          }
          if(linha)partes.push(linha);
        }
        return partes;
      };
      const nomeDaFamilia=quebrar(familia,57);
      const cabecalho=nomeDaFamilia.length<=4?nomeDaFamilia:[];
      const inicio=363+cabecalho.length*65;
      const blocos=linhas.map((texto,i)=>{
        const tamanho=i<2?50:i===5?49:43;
        const partes=quebrar(texto,tamanho);
        const espaco=i===1||i===4||i>=6?31:6;
        return {partes,tamanho,espaco,altura:espaco+partes.length*(tamanho+10)};
      });
      if(!cabecalho.length)blocos.unshift({partes:nomeDaFamilia,tamanho:57,espaco:6,altura:6+nomeDaFamilia.length*67});
      const paginas:(typeof blocos)[]=[[]];let y=inicio;
      for(const [i,bloco] of blocos.entries()){
        const {tamanho,espaco}=bloco;
        const porPagina=Math.floor((1510-inicio-espaco)/(tamanho+10));
        const proximo=blocos[i+1];
        const comPassageiro=bloco.partes[0]?.startsWith('Van gratuita')&&proximo?proximo.altura:0;
        if(y>inicio&&y+bloco.altura+comPassageiro>1510){paginas.push([]);y=inicio;}
        for(let pos=0;pos<bloco.partes.length;pos+=porPagina){
          const partes=bloco.partes.slice(pos,pos+porPagina);
          const altura=espaco+partes.length*(tamanho+10);
          if(y+altura>1510){paginas.push([]);y=inicio;}
          paginas[paginas.length-1].push({partes,tamanho,espaco,altura});y+=altura;
        }
      }
      const imagens:File[]=[];
      for(const [indice,blocosDaPagina] of paginas.entries()){
        if(!ativo)return;
        ctx.fillStyle='white';ctx.fillRect(0,0,1080,1920);
        ctx.drawImage(flores,0,1920-1080*flores.height/flores.width,1080,1080*flores.height/flores.width);
        const base=Math.max(1200,inicio+blocosDaPagina.reduce((s,b)=>s+b.altura,0)+50);
        ctx.fillStyle='white';ctx.fillRect(85,35,910,base+121);
        ctx.drawImage(selo,461,75,158,158*selo.height/selo.width);
        ctx.fillStyle=azul;ctx.textAlign='center';ctx.font=assinatura;ctx.fillText(casamento.nomes,540,269,815);
        ctx.strokeStyle='#bcaa8d';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(417,313);ctx.lineTo(663,313);ctx.stroke();
        ctx.font=`57px ${fonte}`;y=339;
        for(const linha of cabecalho){y+=65;ctx.fillText(linha,540,y);}
        y=inicio;
        for(const bloco of blocosDaPagina){
          ctx.font=`${bloco.tamanho}px ${fonte}`;ctx.fillStyle=bloco.tamanho>43?azul:verde;y+=bloco.espaco;
          for(const texto of bloco.partes){y+=bloco.tamanho+10;ctx.fillText(texto,540,y);}
        }
        ctx.strokeStyle='#b7cabe';ctx.beginPath();ctx.moveTo(255,base);ctx.lineTo(825,base);ctx.stroke();
        ctx.fillStyle=verde;ctx.font=`34px ${fonte}`;
        ctx.fillText(`Gerado em ${gerado} · Brasília${paginas.length>1?` · ${indice+1}/${paginas.length}`:''}`,540,base+61);
        ctx.fillText('Confira eventuais mudanças em Meu convite.',540,base+109);
        const blob=await new Promise<Blob>((resolve,reject)=>tela.toBlob(b=>b?resolve(b):reject(Error()),'image/png'));
        imagens.push(new File([blob],`guia-casamento-${indice+1}.png`,{type:'image/png'}));
      }
      if(ativo)mostrar(imagens);
    }
    void preparar().catch(()=>{if(ativo)falhar(true);});return ()=>{ativo=false;};
  },[familia,linhas,gerado]);
  return <div className="space-y-3">
    <div className={erro?'space-y-1 whitespace-pre-line break-words':'sr-only'}><h3>{casamento.nomes} · {familia}</h3>{linhas.map((linha,i)=><p key={i}>{linha}</p>)}<p>Gerado em {gerado} · Horário de Brasília</p></div>
    {erro?<p role="alert">Não foi possível preparar a imagem. Confira o guia em texto ou tente atualizar.</p>:paginas.length?<ExportarGuia paginas={paginas}/>:<p role="status">Preparando seu guia…</p>}
  </div>;
}
