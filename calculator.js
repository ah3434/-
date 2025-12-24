const state={displayValue:'0',firstOperand:null,operator:null,waitingForSecondOperand:false,isChristmas:false};
const displayElement=document.getElementById('display-value');
const expressionElement=document.getElementById('expression');
const treesContainer=document.getElementById('christmas-trees');
const christmasMusic=document.getElementById('christmas-music');

function updateDisplay(){
    displayElement.textContent=state.displayValue;
    displayElement.classList.remove('small','smaller','christmas');
    if(state.isChristmas){
        displayElement.classList.add('christmas');
    }else{
        const len=state.displayValue.replace(/[^0-9]/g,'').length;
        if(len>9)displayElement.classList.add('smaller');
        else if(len>6)displayElement.classList.add('small');
    }
}

function updateExpression(){
    if(state.firstOperand!==null&&state.operator){
        expressionElement.textContent=formatNumber(state.firstOperand)+state.operator;
    }else{
        expressionElement.textContent='';
    }
}

function formatNumber(n){
    if(Number.isInteger(n)&&Math.abs(n)<1e9){
        return n.toLocaleString('en-US');
    }
    return String(n);
}

function inputDigit(d){
    stopChristmas();
    if(state.waitingForSecondOperand){state.displayValue=d;state.waitingForSecondOperand=false;}
    else{if(state.displayValue.replace(/[^0-9]/g,'').length>=9)return;state.displayValue=state.displayValue==='0'?d:state.displayValue+d;}
    updateDisplay();clearOperatorSelection();
}

function inputDecimal(){
    stopChristmas();
    if(state.waitingForSecondOperand){state.displayValue='0.';state.waitingForSecondOperand=false;updateDisplay();clearOperatorSelection();return;}
    if(!state.displayValue.includes('.')){state.displayValue+='.';updateDisplay();}
    clearOperatorSelection();
}

function inputOperator(op){
    stopChristmas();
    const val=parseFloat(state.displayValue);
    if(state.operator&&state.waitingForSecondOperand){state.operator=op;highlightOperator(op);updateExpression();return;}
    if(state.firstOperand===null)state.firstOperand=val;
    else if(state.operator){const r=calculate(state.firstOperand,val,state.operator);state.displayValue=formatResult(r);state.firstOperand=typeof r==='number'?r:0;updateDisplay();}
    state.waitingForSecondOperand=true;state.operator=op;highlightOperator(op);updateExpression();
}

function calculate(a,b,op){
    switch(op){case'+':return a+b;case'-':return a-b;case'×':return a*b;case'÷':return b===0?'Error':a/b;default:return b;}
}

function formatResult(r){
    if(r==='Error')return'Error';
    const rounded=Math.round(r*1e10)/1e10;
    let s=String(rounded);
    if(s.replace(/[^0-9]/g,'').length>9)s=rounded.toExponential(5);
    return s;
}

function checkChristmasEgg(first,second,op){
    if(op==='÷'&&first===47000&&second===188){
        return true;
    }
    return false;
}

function showChristmas(){
    state.isChristmas=true;
    state.displayValue='Merry Christmas';
    expressionElement.textContent='47,000÷188';
    updateDisplay();
    startTreesFalling();
    playChristmasMusic();
}

function playChristmasMusic(){
    // Jingle Bells 旋律 - 循环播放
    try{
        const AudioContext=window.AudioContext||window.webkitAudioContext;
        const audioCtx=new AudioContext();
        state.audioCtx=audioCtx;
        
        // Jingle Bells完整旋律
        const notes=[
            659.25,659.25,659.25,659.25,659.25,659.25,659.25,783.99,523.25,587.33,659.25,
            698.46,698.46,698.46,698.46,698.46,659.25,659.25,659.25,659.25,587.33,587.33,659.25,587.33,783.99
        ];
        const durations=[
            0.25,0.25,0.5,0.25,0.25,0.5,0.25,0.25,0.25,0.25,0.8,
            0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.125,0.125,0.25,0.25,0.25,0.25,0.8
        ];
        
        function playMelody(){
            if(!state.isChristmas||!state.audioCtx)return;
            let time=audioCtx.currentTime;
            notes.forEach((freq,i)=>{
                const osc=audioCtx.createOscillator();
                const gain=audioCtx.createGain();
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.frequency.value=freq;
                osc.type='triangle';
                gain.gain.setValueAtTime(0.2,time);
                gain.gain.exponentialRampToValueAtTime(0.01,time+durations[i]*0.9);
                osc.start(time);
                osc.stop(time+durations[i]);
                time+=durations[i];
            });
            // 计算总时长并循环
            const totalDuration=durations.reduce((a,b)=>a+b,0)*1000;
            state.musicTimeout=setTimeout(playMelody,totalDuration);
        }
        playMelody();
    }catch(e){
        console.log('Audio not supported');
    }
}

function startTreesFalling(){
    treesContainer.innerHTML='';
    const treeCount=15;
    for(let i=0;i<treeCount;i++){
        setTimeout(()=>{createTree();createSnowflake();},i*300);
    }
    state.treeInterval=setInterval(()=>{
        if(treesContainer.children.length<30){
            createTree();
            createSnowflake();
            createSnowflake();
        }
    },400);
}

function createTree(){
    const tree=document.createElement('div');
    tree.className='tree';
    tree.textContent='🎄';
    tree.style.left=Math.random()*100+'%';
    tree.style.fontSize=(20+Math.random()*25)+'px';
    tree.style.animationDuration=(4+Math.random()*4)+'s';
    treesContainer.appendChild(tree);
    tree.addEventListener('animationend',()=>tree.remove());
}

function createSnowflake(){
    const snow=document.createElement('div');
    snow.className='snowflake';
    snow.textContent='❄';
    snow.style.left=Math.random()*100+'%';
    snow.style.fontSize=(10+Math.random()*15)+'px';
    snow.style.animationDuration=(5+Math.random()*5)+'s';
    treesContainer.appendChild(snow);
    snow.addEventListener('animationend',()=>snow.remove());
}

function stopChristmas(){
    if(state.isChristmas){
        state.isChristmas=false;
        if(state.treeInterval){
            clearInterval(state.treeInterval);
            state.treeInterval=null;
        }
        if(state.musicTimeout){
            clearTimeout(state.musicTimeout);
            state.musicTimeout=null;
        }
        treesContainer.innerHTML='';
        if(state.audioCtx){
            state.audioCtx.close();
            state.audioCtx=null;
        }
    }
}

function performEquals(){
    if(state.operator===null||state.waitingForSecondOperand)return;
    const val=parseFloat(state.displayValue);
    
    if(checkChristmasEgg(state.firstOperand,val,state.operator)){
        showChristmas();
        state.firstOperand=null;state.operator=null;state.waitingForSecondOperand=false;
        clearOperatorSelection();
        return;
    }
    
    const r=calculate(state.firstOperand,val,state.operator);
    expressionElement.textContent=formatNumber(state.firstOperand)+state.operator+formatNumber(val)+'=';
    state.displayValue=formatResult(r);state.firstOperand=null;state.operator=null;state.waitingForSecondOperand=false;
    updateDisplay();clearOperatorSelection();
}

function clearAll(){
    stopChristmas();
    state.displayValue='0';state.firstOperand=null;state.operator=null;state.waitingForSecondOperand=false;
    expressionElement.textContent='';
    updateDisplay();clearOperatorSelection();
}

function toggleSign(){
    stopChristmas();
    if(state.displayValue==='0'||state.displayValue==='Error')return;
    state.displayValue=state.displayValue.startsWith('-')?state.displayValue.slice(1):'-'+state.displayValue;
    updateDisplay();
}

function percentage(){
    stopChristmas();
    if(state.displayValue==='Error')return;
    state.displayValue=formatResult(parseFloat(state.displayValue)/100);
    updateDisplay();
}

function highlightOperator(op){clearOperatorSelection();document.querySelectorAll('.btn-operator[data-value]').forEach(b=>{if(b.dataset.value===op)b.classList.add('selected');});}
function clearOperatorSelection(){document.querySelectorAll('.btn-operator').forEach(b=>b.classList.remove('selected'));}

document.querySelector('.buttons').addEventListener('click',e=>{
    const btn=e.target.closest('.btn');if(!btn)return;
    const action=btn.dataset.action,value=btn.dataset.value;
    if(state.displayValue==='Error'&&action!=='clear')return;
    if(state.isChristmas&&action!=='clear'){stopChristmas();state.displayValue='0';expressionElement.textContent='';updateDisplay();}
    switch(action){case'digit':inputDigit(value);break;case'decimal':inputDecimal();break;case'operator':inputOperator(value);break;case'equals':performEquals();break;case'clear':clearAll();break;case'toggle-sign':toggleSign();break;case'percentage':percentage();break;}
});

document.addEventListener('keydown',e=>{
    if(state.displayValue==='Error'&&e.key!=='Escape'&&e.key!=='c')return;
    if(state.isChristmas&&e.key!=='Escape'&&e.key!=='c'){stopChristmas();state.displayValue='0';expressionElement.textContent='';updateDisplay();}
    if(e.key>='0'&&e.key<='9')inputDigit(e.key);
    else if(e.key==='.')inputDecimal();
    else if(e.key==='+')inputOperator('+');
    else if(e.key==='-')inputOperator('-');
    else if(e.key==='*')inputOperator('×');
    else if(e.key==='/'){e.preventDefault();inputOperator('÷');}
    else if(e.key==='Enter'||e.key==='=')performEquals();
    else if(e.key==='Escape'||e.key==='c')clearAll();
    else if(e.key==='%')percentage();
    else if(e.key==='Backspace'){state.displayValue=state.displayValue.length>1?state.displayValue.slice(0,-1):'0';updateDisplay();}
});

updateDisplay();