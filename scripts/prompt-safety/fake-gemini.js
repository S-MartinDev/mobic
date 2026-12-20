// Stand-in for the Gemini API: records every request, replies with a valid reply for either route.
const http=require('http');let cap=[];
http.createServer((req,res)=>{
  let b='';req.on('data',d=>b+=d);req.on('end',()=>{
    if(req.url==='/__captured'){res.end(JSON.stringify(cap));return}
    if(req.url==='/__reset'){cap=[];res.end('ok');return}
    let j={};try{j=JSON.parse(b)}catch{}
    cap.push({url:req.url,body:j});
    const props=j.generationConfig?.responseSchema?.properties||j.config?.responseSchema?.properties||{};
    const mark='points' in props;
    const text=mark?JSON.stringify({points:[{index:0,awarded:true,comment:'ok'}],score:1,feedback:'Good.',improve:'More.'})
     :JSON.stringify({responseType:'concept',specTag:'General',score:null,maxMarks:null,summary:null,markScheme:[],working:'',examinerTraps:[],explanation:/HEADINGTEST/.test(JSON.stringify(j.contents))?'### The Big Picture\n\nDemand falls.':/IMGTEST/.test(JSON.stringify(j.contents))?'Answer ![track](http://127.0.0.1:4010/pixel.png?leak=1) <img src=x onerror="window.__xss=1"> <script>window.__xss=2</script> [click](javascript:window.__xss=3) done':'Fine.',nextSteps:['a','b','c']});
    res.setHeader('content-type','application/json');
    res.end(JSON.stringify({candidates:[{content:{role:'model',parts:[{text}]},finishReason:'STOP'}]}));
  });
}).listen(4010,()=>console.log('fake gemini on 4010'));
