const params=new URLSearchParams(location.search),county=countyData.find(c=>c.id===params.get('county')),kind=params.get('type');
if(county&&['summary','reader'].includes(kind)){
 const item=county.drive[kind],label=kind==='reader'?'主題式知識讀本':'報告及現場討論摘要';
 document.title=`${county.name}${label}｜教網成果知識共學庫`;document.querySelector('#title').textContent=county.name+'｜'+label;
 document.querySelector('#description').textContent=county.topic+'。含原始來源脈絡，請依文件標註研讀。';
 const a=document.querySelector('#open');a.href=item.url;a.hidden=false;
 const frame=document.createElement('iframe');frame.title=county.name+label;frame.className='document-frame';frame.src=`https://drive.google.com/file/d/${encodeURIComponent(item.id)}/preview`;frame.allowFullscreen=true;document.querySelector('#document').append(frame);
}else{document.querySelector('#description').textContent='找不到指定文件，請回到縣市共學庫重新選取。';}
