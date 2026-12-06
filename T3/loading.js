import { DefaultLoadingManager as manager } from 'three';
const label=document.getElementById('load-label'), bar=document.getElementById('progress');
const start=document.getElementById('start');
let failed=false;
function report(error){
  failed=true;
  label.textContent='Falha ao carregar '+error+'. Confira os arquivos e recarregue a página.';
  start.disabled=true;
}
manager.onError=report;
manager.onProgress=(_,loaded,total)=>{
  bar.max=total; bar.value=loaded;
  if(!failed) label.textContent=`Carregando o castelo · ${loaded} de ${total}`;
};
manager.onLoad=()=>{
  if(!failed){ label.textContent='Castelo carregado'; start.disabled=false; start.focus(); }
};
// O item da cena mantém a barreira aberta durante a importação dos módulos e a criação do cenário.
manager.itemStart('cena');
try{
  await import('./basicScene.js');
}catch(error){
  console.error(error);
  report(error.message);
}finally{
  manager.itemEnd('cena');
}
