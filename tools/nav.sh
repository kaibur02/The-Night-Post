node tools/test.mjs 'await test(()=>{
 let T=test,width=600,step=.25,visited=new Uint8Array(width**2),queue=[[0,71]],i=0;
 function pt(x,z){return (x*4+300)+(z*4+268)*width}
 while(i<queue.length){let [x,z]=queue[i++];for(let [u,v] of [[x+.25,z],[x-.25,z],[x,z+.25],[x,z-.25]])if(visited[pt(u,v)]===0&&T.valid(u,v)){visited[pt(u,v)]=1;queue.push([u,v])}}
 console.log("reachable",i)
 for(let [name,x,z,r] of T.interact){
 let d=99;
 for(let [u,v] of queue){let l=(x-u)**2+(z-v)**2;if(l<d*d)d=Math.sqrt(l)}
 console.log(name,d.toFixed(2),r,d<r?"ok":"FAIL")
 }
 for(let [x,z] of [[-.94,43.51],[-42.82,.84],[42.17,-.41],[-.61,-42.99]])console.log("staging",x,z,T.valid(x,z));
 let off=[];for(let x=-66;x<66;x+=step)for(let z=-65;z<75;z+=step)if(T.valid(x,z)&&!visited[pt(x,z)])off.push([x,z]);
 console.log("disconnected",off.length,JSON.stringify(off.slice(0,12)))
})'
