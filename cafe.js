// The Nine Lives Café order form, its test cases, bug reports and API responses.
{
const $=id=>document.getElementById(id), T=id=>document.querySelector(`[data-testid=${id}]`);
const peso=n=>(n<0?'-':'')+'₱'+Math.abs(n).toFixed(2);
const menu=[['Latte',125],['Catpuccino',140],['Tuna toast',165]];
const bugs=[
 {t:'Quantity can go below zero',sev:'High',hint:'Rule 1. Try going down instead of up.',
  sum:'Tested the quantity limits on the café order form. The upper limit holds, but the quantity can drop below zero, which makes the total negative.',
  data:'1 Latte at ₱125, then 0 and -1',
  steps:['Find Latte in the order form. Its quantity starts at 1.','Press the minus button to bring it to 0.','Press the minus button again.'],
  exp:'Quantity stays at 0 and the subtotal stays at ₱0.00.',act:'Quantity becomes -1, the subtotal is -₱125.00 and the total is -₱76.00.',
  ver:[['Positive','Raise Latte from 9 to 10: accepted, subtotal is ₱1250.00.',1],['Negative','Press plus at 10, then type 11: quantity stays at 10.',1],['Negative','Press minus at 0: quantity becomes -1.',0]],
  ac:[['Rule 1: no more than 10 of each item',1],['Rule 1: no fewer than 0 of each item',0]],
  obs:['The order can still be placed with a negative total, so the café would owe the customer money.','Cause: the code sets an upper limit but no lower one.'],
  alt:'Order form with Latte quantity -1, subtotal minus 125 pesos and total minus 76 pesos highlighted in red'},
 {t:'Promo code can be applied more than once',sev:'High',hint:'Rule 2. What does "once" mean here?',
  sum:'Tested the PURR10 promo code. It gives the right discount the first time, but every extra press of Apply adds another 10%.',
  data:'1 Latte at ₱125, code PURR10',
  steps:['Keep one Latte in the order.','Type PURR10 in the promo code box and press Apply.','Press Apply again.'],
  exp:'Discount stays at 10%, which is ₱12.50.',act:'Discount becomes 20%, which is ₱25.00.',
  ver:[['Positive','Apply PURR10 once: discount is ₱12.50, total is ₱161.50.',1],['Negative','Apply WOOF20 after PURR10: rejected, and the valid discount stays.',1],['Negative','Apply PURR10 a second time: discount doubles to ₱25.00.',0]],
  ac:[['Rule 2: PURR10 takes 10% off',1],['Rule 2: once per order',0]],
  obs:['Ten presses take 100% off, so the items are free.','Cause: each press adds to a counter, with no check that the code is already in use.'],
  alt:'Order form with a 20 percent discount of 25 pesos highlighted in red'},
 {t:'Delivery is charged at exactly ₱500',sev:'Medium',hint:'Rule 3. Check the boundary itself.',
  sum:'Tested the free delivery rule just below, at and just above ₱500. It is right on both sides, but an order of exactly ₱500 is still charged for delivery.',
  data:'Subtotals of ₱495, ₱500 and ₱515',
  steps:['Set Latte to 4 and leave the other items at 0.','Check that the subtotal is ₱500.00.','Look at the delivery line.'],
  exp:'Delivery is free and the total is ₱500.00.',act:'Delivery is ₱49.00 and the total is ₱549.00.',
  ver:[['Negative','3 Tuna toast, ₱495: delivery is ₱49.00.',1],['Positive','3 Latte and 1 Catpuccino, ₱515: delivery is free.',1],['Positive','4 Latte, ₱500: delivery is ₱49.00 instead of free.',0]],
  ac:[['Rule 3: ₱49 delivery below ₱500',1],['Rule 3: free delivery at ₱500 or more',0]],
  obs:['The rule does not say whether ₱500 is counted before or after a discount. The form uses the amount before. Please confirm this is intended.','Cause: the check uses &gt; 500 instead of &gt;= 500.'],
  alt:'Order form with subtotal 500 pesos and delivery 49 pesos highlighted in red'},
 {t:'A name made of spaces is accepted',sev:'Medium',hint:'Rule 4. A name can look filled in.',
  sum:'Tested the required name on the order form. An empty name is rejected, but a name made only of spaces goes through.',
  data:'1 Latte, name of three spaces',
  steps:['Keep one Latte in the order.','Type three spaces in the name box.','Press Place order.'],
  exp:'The form shows "Please enter a name." and the order is not placed.',act:'The order is placed with a blank name.',
  ver:[['Positive','Name Mochi: order is placed for Mochi.',1],['Negative','Empty name: "Please enter a name." is shown.',1],['Negative','Name of three spaces: order is placed.',0]],
  ac:[['Rule 4: an empty name is rejected',1],['Rule 4: a real name is required',0]],
  obs:['Staff would not know whose order it is.','Cause: the form checks for empty text without trimming the spaces first.'],
  alt:'Order form with a blank-looking name and the message Order placed highlighted in red'},
 {t:'Start over keeps the discount',sev:'Medium',hint:'Rule 5. Is everything really cleared?',
  sum:'Tested the Start over button. It clears the quantities, code and name, but the old discount carries over to the next order.',
  data:'1 Latte at ₱125, code PURR10',
  steps:['Keep one Latte in the order and apply PURR10.','Press Start over.','Add one Latte again.'],
  exp:'No discount, and the total is ₱174.00.',act:'The 10% discount is still applied and the total is ₱161.50.',
  ver:[['Positive','Quantities go back to 0 after Start over.',1],['Positive','The promo code and name boxes are empty.',1],['Negative','Add one Latte to the new order: a ₱12.50 discount appears without a code.',0]],
  ac:[['Rule 5: quantities, code and name are cleared',1],['Rule 5: the whole order is cleared',0]],
  obs:['The code box is empty, so the customer cannot see where the discount comes from.','Cause: the reset clears the fields but not the saved discount.'],
  alt:'Order form with an empty promo code box and a 10 percent discount highlighted in red'}];
const apiBugs=[
 {t:'API accepts a negative quantity',sev:'High',env:'Local practice API, Postman collection',
  sum:'Tested the quantity check when creating an order through the API. Zero and anything above 10 are rejected, but a negative quantity is accepted and saved.',
  data:'{ "name": "Mochi", "item": "latte", "quantity": -1 }',
  steps:['Start the API with npm run api.','Send POST /orders with the test data as the body.','Check the status code and the total in the response.'],
  exp:'Status 400 with an error about the quantity. No order is created.',act:'Status 201. An order is created with a total of -76.',
  ver:[['Positive','POST with quantity 1: 201, total is 174.',1],['Negative','POST with quantity 0: 400, "quantity must be 1 to 10".',1],['Negative','POST with quantity 11: 400, "quantity must be 1 to 10".',1],['Negative','POST with quantity -1: 201, total is -76.',0]],
  ac:[['Quantity above 10 is rejected',1],['Quantity below 1 is rejected',0]],
  obs:['The order form has the same problem in BUG-1. Fixing only the form would still leave the API open to it.','Cause: the check rejects 0 and anything above 10, but not numbers below 0.'],
  alt:'API response with status 201, quantity -1 and total -76 highlighted in red'},
 {t:'API returns success for a deleted order',sev:'Medium',env:'Local practice API, Postman collection',
  sum:'Tested reading an order after it was deleted. The delete works, but reading the order again returns a success status with an empty result.',
  data:'Order 1, created and then deleted',
  steps:['Send POST /orders with a valid order and note its id.','Send DELETE /orders/{id}.','Send GET /orders/{id} with the same id.'],
  exp:'Status 404 with an "order not found" error.',act:'Status 200 with null as the body.',
  ver:[['Positive','GET an existing order: 200 with the right details.',1],['Positive','DELETE the order: 204.',1],['Negative','DELETE it a second time: 404, "order not found".',1],['Negative','GET the deleted order: 200 with null.',0]],
  ac:[['A deleted order is removed',1],['Reading a missing order returns 404',0]],
  obs:['An order id that never existed, such as 999, gives the same wrong result.','Cause: when no order is found, the code sends null with status 200 instead of a 404.'],
  alt:'API response with status 200 and a null body highlighted in red'}];
const mark=ok=>`<span class="${ok?'Pass':'Fail'}">${ok?'PASSED':'FAILED'}</span>`;
// [id, title, rule(s), technique, priority, test data, [[step, expected], ...], bug number, actual result]
const cases=[
 ['TC-01','Quantity stops at the upper limit',[1],'Boundary value','High','Latte: 9, 10, 11',[['Set Latte to 9 and press plus','Quantity is 10'],['Press plus again','Quantity stays 10'],['Type 11 in the quantity box','Quantity returns to 10, subtotal is ₱1250.00']]],
 ['TC-02','Quantity stops at the lower limit',[1],'Boundary value','High','Latte: 1, 0, -1',[['Set Latte to 1 and press minus','Quantity is 0'],['Press minus again','Quantity stays 0, subtotal stays ₱0.00']],1,'Quantity becomes -1 and the subtotal is -₱125.00.'],
 ['TC-03','A valid promo code takes 10% off',[2],'Equivalence partition','High','1 Latte, PURR10',[['Enter PURR10 and press Apply','Message says the code is applied'],['Check the summary','Discount is ₱12.50, total is ₱161.50']]],
 ['TC-04','A promo code works once per order',[2],'Negative','High','1 Latte, PURR10 twice',[['Apply PURR10','Discount is ₱12.50'],['Press Apply again','Discount is still ₱12.50']],2,'Discount doubles to ₱25.00.'],
 ['TC-05','Delivery is charged just below ₱500',[3],'Boundary value','High','3 Tuna toast (₱495)',[['Set Latte to 0 and Tuna toast to 3','Subtotal is ₱495.00'],['Check delivery','Delivery is ₱49.00, total is ₱544.00']]],
 ['TC-06','Delivery is free at exactly ₱500',[3],'Boundary value','High','4 Latte (₱500)',[['Set Latte to 4','Subtotal is ₱500.00'],['Check delivery','Delivery is free']],3,'Delivery is ₱49.00.'],
 ['TC-07','Delivery is free just above ₱500',[3],'Boundary value','Medium','3 Latte, 1 Catpuccino (₱515)',[['Set Latte to 3 and Catpuccino to 1','Subtotal is ₱515.00'],['Check delivery','Delivery is free, total is ₱515.00']]],
 ['TC-08','An empty name is rejected, then corrected',[4],'Negative and recovery','High','Name: empty, then Mochi',[['Press Place order with no name','Form asks for a name'],['Enter Mochi and press Place order','Order is placed for Mochi']]],
 ['TC-09','A name made of spaces is rejected',[4],'Error guessing','Medium','Name: three spaces',[['Type three spaces as the name','Spaces are entered'],['Press Place order','Form asks for a name']],4,'The order is placed with a blank name.'],
 ['TC-10','Start over leaves nothing behind',[5],'State transition','High','2 Latte, PURR10, name Mochi',[['Set up the order, then press Start over','Quantities, code and name are cleared'],['Add one Latte','Discount is ₱0.00, total is ₱174.00']],5,'Discount is ₱12.50 on the new order.'],
 ['TC-11','Promo and delivery rules work together',[2,3],'Decision table','High','Four combinations, in the table below',[['Place each subtotal without the code','Totals are ₱174.00 and ₱515.00'],['Start fresh and repeat with PURR10','Totals are ₱161.50 and ₱463.50'],['Check delivery on the discounted ₱515 order','Still free, because the rule uses the subtotal before discount']]],
 ['TC-12','Discount follows a changed quantity',[2,3],'State transition','High','PURR10, Latte 1, then 5, then 2',[['Apply PURR10 to 1 Latte','Total is ₱161.50'],['Change Latte to 5','Discount is ₱62.50, delivery is free, total is ₱562.50'],['Change Latte to 2','Discount is ₱25.00, delivery returns to ₱49.00, total is ₱274.00']]],
 ['TC-13','A full mixed order from start to finish',[1,2,3,4,5],'End to end','High','2 Latte, 1 Catpuccino, 1 Tuna toast, code " purr10 ", name Mochi',[['Add all the items','Subtotal is ₱555.00, delivery is free'],['Apply the code in lower case with spaces around it','Discount is ₱55.50, total is ₱499.50'],['Enter the name and place the order','Order is placed for Mochi'],['Press Start over','Quantities and name are cleared']]],
 ['TC-14','A wrong code does not remove a valid one',[2],'Negative','Medium','PURR10, then WOOF20',[['Apply PURR10','Discount is ₱12.50'],['Apply WOOF20','Message says the code is not valid'],['Check the summary','Discount is still ₱12.50, total is ₱161.50']]],
 ['TC-15','HTML in the name is shown as plain text',[4],'Security (XSS)','High','Name: &lt;img src=x onerror=alert(1)&gt;',[['Enter the HTML as the name and place the order','The message shows the characters as typed'],['Inspect the message','No image element was created and no script ran']]],
 ['TC-16','An order can be placed with the keyboard only',[2,4],'Accessibility','Medium','1 Latte, PURR10, name Mochi',[['Focus the promo box, type the code, press Tab, then Enter','Code is applied'],['Press Tab, type the name, press Tab, then Enter','Order is placed for Mochi']]]];
let qty=[1,0,0], promos=0; const found=new Set();

$('menu').innerHTML=menu.map(([n,p],i)=>`<div class="item"><div><b>${n}</b>₱${p}</div><div class="qty"><button data-i="${i}" data-d="-1" aria-label="Fewer ${n}">−</button><input id="q${i}" type="number" aria-label="${n} quantity"><button data-i="${i}" data-d="1" aria-label="More ${n}">+</button></div></div>`).join('');
const td=(l,x)=>`<td data-l="${l}">${x}</td>`;
function list(f){
 $('filter').innerHTML=['All','Passed','Failed'].map(x=>`<button id="f${x}" aria-pressed="${x===f}">${x}</button>`).join('');
 $('cases').innerHTML=cases.filter(c=>f==='All'||(f==='Failed')===!!c[7]).map(([id,t,rules,tech,pri,data,steps,bug,act])=>{const res=bug?`<span class="Fail">Fail, BUG-${bug}</span>`:'<span class="Pass">Pass</span>';
  return `<details class="tc"${id==='TC-13'?' open':''}><summary><b>${id}</b><strong>${t}</strong><span class="t">${tech}</span><span class="p">${pri}</span>${res}</summary><div class="more"><p><b>Rules:</b> ${rules.join(', ')}. <b>Technique:</b> ${tech}. <b>Priority:</b> ${pri}.</p><p><b>Before you start:</b> the page is freshly loaded, with one Latte in the order.</p><p><b>Test data:</b> ${data}</p><table><thead><tr><th>Step</th><th>Expected result</th></tr></thead><tbody>${steps.map(([a,b],i)=>`<tr>${td('Step',`${i+1}. ${a}`)}${td('Expected',b)}</tr>`).join('')}</tbody></table>${act?`<p class="Fail">Actual: ${act}</p>`:''}</div></details>`}).join('');
}
$('filter').onclick=e=>{const b=e.target.closest('button');if(b){list(b.textContent);$(b.id).focus()}};
list('All');
$('decide').innerHTML=[['₱125','No','₱0.00','₱49.00','₱174.00'],['₱125','Yes','₱12.50','₱49.00','₱161.50'],['₱515','No','₱0.00','Free','₱515.00'],['₱515','Yes','₱51.50','Free','₱463.50']].map(v=>'<tr>'+v.map((x,i)=>td(['Subtotal','PURR10','Discount','Delivery','Total'][i],x)).join('')+'</tr>').join('');
$('trace').innerHTML=['Quantity 0 to 10','Promo once per order','Delivery charge','Name required','Start over clears all'].map((n,i)=>{const c=cases.filter(x=>x[2].includes(i+1));return '<tr>'+td('Rule',`${i+1}. ${n}`)+td('Covered by',c.map(x=>x[0]).join(', '))+td('Open bugs',`<span class="Fail">${[...new Set(c.filter(x=>x[7]).map(x=>'BUG-'+x[7]))].join(', ')}</span>`)+'</tr>'}).join('');

const all=n=>n<6?bugs[n-1]:apiBugs[n-6];
const card=(n,isNew)=>{const b=all(n);return `<button type="button" class="rep got${isNew?' new':''}" data-bug="${n}"><b>BUG-${n}: ${b.t}</b><small>${b.sev} severity</small><span class="open">Open report</span></button>`};
const detail=(b,n)=>`<div><div class="chips"><span class="f1">QA Status: Failed</span><span>Severity: ${b.sev}</span></div>
  <h4>Summary</h4><p>${b.sum}</p>
  <p><b>Environment:</b> ${b.env||'Portfolio demo, Chrome'}</p><p><b>Account:</b> None needed</p><p><b>Test data:</b> ${b.data}</p>
  <h4>Steps to Reproduce</h4><ol>${b.steps.map(s=>`<li>${s}</li>`).join('')}</ol>
  <p><b>Expected:</b> ${b.exp}</p><p><b>Actual:</b> ${b.act}</p>
  <h4>Verification Performed</h4><ul>${b.ver.map(([k,x,ok])=>`<li>[${k}] ${x} ${mark(ok)}</li>`).join('')}</ul></div>
  <div><h4>Evidence (failed)</h4><a href="evidence/bug-${n}.png" target="_blank" rel="noopener"><img src="evidence/bug-${n}.png" alt="${b.alt}"></a>
  <h4>Acceptance Criteria Results</h4><ul>${b.ac.map(([x,ok])=>`<li>${x}: ${mark(ok)}</li>`).join('')}</ul>
  <h4>Observations</h4><ol>${b.obs.map(x=>`<li>${x}</li>`).join('')}</ol>
  <h4>Result</h4><p>${mark(0)}. To be retested after the fix.</p></div>`;
function openReport(n){
 $('rt').textContent=`BUG-${n}: ${all(n).t}`;$('rb').innerHTML=detail(all(n),n);
 $('toast').classList.remove('show');$('report').showModal();$('report').scrollTop=0}
const moves=matchMedia('(prefers-reduced-motion:no-preference)').matches;
let toastTimer;
function celebrate(i){
 const last=found.size===5;
 $('tb').innerHTML=`<b>${last?'All five found! You would make a great QA cat.':`Bug found! ${found.size} of 5`}</b><button type="button" data-bug="${i+1}">Open the BUG-${i+1} report</button>`;
 $('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),last?9000:6000);
 if(!moves)return;
 const o=document.querySelector('.cafe').getBoundingClientRect(),n=last?26:12;
 for(let k=0;k<n;k++){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','bit');s.innerHTML=`<use href="#${k%3?'bean':'heart'}"/>`;
  s.style.cssText=`color:#f58d86;left:${o.left+o.width/2-13}px;top:${Math.max(120,Math.min(innerHeight-160,o.top+o.height/2))}px`;document.body.append(s);
  const a=Math.PI*2*k/n,d=110+k%4*42;
  s.animate([{transform:'scale(.2)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-40}px) rotate(${k*40}deg) scale(1)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*d*1.1}px,${Math.sin(a)*d+70}px) rotate(${k*70}deg) scale(.7)`,opacity:0}],{duration:1100,easing:'ease-out'}).onfinish=()=>s.remove()}
}
function reports(isNew){
 $('score').textContent=`${found.size} of 5 bugs found`;
 $('dots').innerHTML=bugs.map((_,i)=>`<svg viewBox="0 0 60 44"${found.has(i)?' class="on"':''}><use href="#bug"/></svg>`).join('');
 $('reports').innerHTML=bugs.map((b,i)=>found.has(i)?card(i+1,isNew===i||isNew==='all'):`<div class="rep no"><b>Not found yet.</b> ${b.hint}</div>`).join('');
}
function hit(i){if(found.has(i))return;found.add(i);reports(i);celebrate(i)}

// The planted bugs live in the functions below, each marked BUG-n.
function draw(){
 const sub=qty.reduce((s,q,i)=>s+q*menu[i][1],0), off=sub*.1*promos;   // BUG-2: discount stacks
 const ship=sub===0||sub>500?0:49;                                     // BUG-3: should be >= 500
 qty.forEach((q,i)=>{if($('q'+i).value!==String(q))$('q'+i).value=q});
 T('subtotal').textContent=peso(sub);
 T('discount').textContent=promos?`${promos*10}%, ${peso(-off)}`:peso(0);
 T('delivery').textContent=ship?peso(ship):sub?'Free':peso(0);
 T('total').textContent=peso(sub-off+ship);
 if(qty.some(q=>q<0))hit(0);
 if(promos>1)hit(1);
 if(sub===500)hit(2);
}
const set=(i,v)=>{qty[i]=Math.min(10,Math.trunc(v)||0);draw()};         // BUG-1: no lower limit
$('menu').onclick=e=>{const b=e.target.closest('button');if(b)set(+b.dataset.i,qty[b.dataset.i]+ +b.dataset.d)};
$('menu').oninput=e=>{if(e.target.value!=='')set(+e.target.id[1],+e.target.value)};
$('menu').addEventListener('focusout',()=>draw());
$('apply').onclick=()=>{
 if($('promo').value.trim().toUpperCase()==='PURR10'){if(promos<10)promos++;$('msg').textContent='Promo code applied.'}
 else $('msg').textContent='That code is not valid.';
 draw()};
$('order').onclick=()=>{
 const n=$('cname').value;
 if(!qty.some(q=>q))return $('msg').textContent='Add something to your order first.';
 if(!n)return $('msg').textContent='Please enter a name.';              // BUG-4: should trim
 $('msg').textContent=`Order placed for ${n}. (Demo only, no coffee is coming.)`;
 if(!n.trim())hit(3)};
$('reset').onclick=()=>{
 qty=[0,0,0];$('promo').value='';$('cname').value='';                   // BUG-5: promos is not reset
 $('msg').textContent='Order cleared.';if(promos)hit(4);draw()};
$('reveal').onclick=()=>{bugs.forEach((_,i)=>found.add(i));reports('all');$('score').textContent='All 5 reports shown'};
// Responses recorded from a run against cafe-api/server.js
const order='{"id":1,"name":"Mochi","item":"latte","quantity":1,"subtotal":125,"delivery":49,"total":174}';
const calls=[
 ['GET','/menu','List the menu','',200,'[{"id":"latte","name":"Latte","price":125},{"id":"catpuccino","name":"Catpuccino","price":140},{"id":"tuna-toast","name":"Tuna toast","price":165}]','Status is 200. Three items, each with an id, name and price.'],
 ['POST','/orders','Create an order','{ "name": "Mochi", "item": "latte", "quantity": 1 }',201,order,'Status is 201. Total is 174, including delivery.'],
 ['GET','/orders/1','Read the order back','',200,order,'Status is 200. It is the order just created.'],
 ['POST','/orders','Leave out the name','{ "item": "latte", "quantity": 1 }',400,'{"error":"name is required"}','Status is 400. The error names the missing field.'],
 ['POST','/orders','Send broken JSON','{ "name": "Mochi", ',400,'{"error":"body is not valid JSON"}','Status is 400.'],
 ['DELETE','/orders/1','Delete the order','',204,'','Status is 204.'],
 ['POST','/orders','Order a negative quantity','{ "name": "Mochi", "item": "latte", "quantity": -1 }',201,'{"id":2,"name":"Mochi","item":"latte","quantity":-1,"subtotal":-125,"delivery":49,"total":-76}','Status is 400.','BUG-6, high severity. The API accepts the order and returns a negative total.'],
 ['GET','/orders/1','Read a deleted order','',200,'null','Status is 404.','BUG-7, medium severity. The API reports success for an order that no longer exists.']];
function call(n){
 $('reqs').innerHTML=calls.map((c,i)=>`<button id="r${i}" data-n="${i}" aria-pressed="${i===n}"><b>API-0${i+1}</b>${c[2]}<span class="${c[7]?'Fail':'Pass'}">${c[7]?'Fail':'Pass'}</span></button>`).join('');
 const [m,u,t,b,s,r,e,bug]=calls[n], nice=r?(()=>{const v=JSON.parse(r);return Array.isArray(v)?'[\n'+v.map(x=>'  '+JSON.stringify(x)).join(',\n')+'\n]':JSON.stringify(v,null,2)})():'(empty)';
 $('res').innerHTML=`<h3>${t}</h3><b>Request</b><pre>${m} ${u}${b?'\n\n'+b:''}</pre><p><b>Response, status ${s}</b></p><pre>${nice}</pre><p><b>Expected:</b> ${e}</p>${bug?`<p class="Fail">${bug}</p>`:''}`;
}
$('apireps').innerHTML=apiBugs.map((b,i)=>card(i+6)).join('');
$('reqs').onclick=e=>{const b=e.target.closest('button');if(b){call(+b.dataset.n);$('r'+b.dataset.n).focus()}};
call(6);
reports();draw();

// Feedback only: these watch the form. The café logic above is not changed.
document.addEventListener('click',e=>{const b=e.target.closest('[data-bug]');if(b)openReport(+b.dataset.bug)});
$('rx').onclick=()=>$('report').close();
$('report').onclick=e=>{if(e.target===$('report'))$('report').close()};
const play=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
document.querySelectorAll('.cafe').forEach(c=>c.addEventListener('animationend',e=>e.target.classList.remove('bump','shake','pop')));
new MutationObserver(ms=>new Set(ms.map(m=>m.target.nodeType===3?m.target.parentElement:m.target)).forEach(el=>play(el,'bump'))).observe(document.querySelector('.cafe dl'),{childList:true,subtree:true,characterData:true});
new MutationObserver(()=>{const t=$('msg').textContent;play($('msg'),'pop');if(t.startsWith('That code'))play($('promo'),'shake');if(t.startsWith('Please enter'))play($('cname'),'shake')}).observe($('msg'),{childList:true});
$('menu').addEventListener('click',e=>{const b=e.target.closest('button');if(b)play($('q'+b.dataset.i),'bump')});

}
