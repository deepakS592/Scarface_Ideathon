const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const modal = $('#builder-modal');
const previewView = $('#preview-view');
const form = $('#document-form');
let activeType = null;
let currentData = null;
let currentHtml = '';

const sources = {
  sale: {
    title: 'Sale Deed',
    source: 'Himachal Pradesh · NGDRS Sale Deed Fillable Model · 2016 example',
    url: 'https://ngdrs.gov.in/NGDRS_Website/templates/himachal_pradesh/SaleDeed_Fillable.pdf',
    note: 'Himachal Pradesh NGDRS reference model (2016 example). The generator follows its sale-deed structure and 13 covenant topics, with editable party/property/payment fields. State-specific recitals and current law require advocate review; this is not a current universal form.',
    fields: [
      {section:'Execution details'},
      {name:'place',label:'Place of execution',required:true,placeholder:'Shimla'},
      {name:'date',label:'Date of execution',type:'date',required:true},
      {section:'Seller / First Party'},
      {name:'seller',label:'Seller full name',required:true},
      {name:'sellerParent',label:'Father / spouse name'},
      {name:'sellerAddress',label:'Seller full address',required:true,full:true},
      {name:'sellerPan',label:'Seller PAN (if applicable)'},
      {section:'Purchaser / Second Party'},
      {name:'buyer',label:'Purchaser full name',required:true},
      {name:'buyerParent',label:'Father / spouse name'},
      {name:'buyerAddress',label:'Purchaser full address',required:true,full:true},
      {name:'buyerPan',label:'Purchaser PAN (if applicable)'},
      {name:'buyerEligibility',label:'Himachal Pradesh purchaser eligibility recital',required:true,placeholder:'Enter the verified declaration, or N/A if legally inapplicable',full:true,hint:'The 2016 source model contains a Himachal bonafide agriculturist declaration. Do not use the recital unless it is legally applicable.'},
      {section:'Property schedule'},
      {name:'propertyType',label:'Property type',required:true,placeholder:'Land / house / flat'},
      {name:'propertyDescription',label:'Property description',required:true,full:true,area:'textarea',placeholder:'Full description of the property being conveyed'},
      {name:'revenueRef',label:'Khata / Khatoni / Khasra / Survey reference',required:true,full:true},
      {name:'area',label:'Area / measurement',required:true},
      {name:'village',label:'Village / locality',required:true},
      {name:'tehsil',label:'Tehsil'},
      {name:'district',label:'District',required:true},
      {name:'jamabandi',label:'Jamabandi / revenue record year'},
      {name:'roadDistance',label:'Distance from NH / State Highway / link road',type:'select',required:true,placeholder:'Select road-distance band',options:['25–50 metres','50–100 metres','100–1,000 metres','More than 1,000 metres','Not applicable / verify locally']},
      {name:'north',label:'North boundary'}, {name:'south',label:'South boundary'},
      {name:'east',label:'East boundary'}, {name:'west',label:'West boundary'},
      {section:'Consideration and possession'},
      {name:'saleAmount',label:'Total sale consideration (₹)',required:true,type:'number'},
      {name:'saleWords',label:'Amount in words',required:true,full:true},
      {name:'paymentReference',label:'Payment receipt / mode details',required:true,full:true},
      {name:'possessionDate',label:'Vacant possession delivered on',type:'date',required:true},
      {name:'marketValue',label:'Market value (₹)'},
      {name:'circleRate',label:'Circle rate / unit'},
      {name:'stampInfo',label:'E-stamp certificate / stamp details',full:true},
      {name:'witness1',label:'Witness 1 name and address',required:true,full:true},
      {name:'witness2',label:'Witness 2 name and address',required:true,full:true},
      {check:'I confirm the full sale consideration entered above has been received and the facts are true to the best of my knowledge.'}
    ]
  },
  rent: {
    title: 'Rent Agreement',
    source: 'Punjab · Punjab Rent Act, 1995 · Schedule I (India Code compilation updated to 15 September 2025)',
    url: 'https://indiacode.gov.in/server/api/core/bitstreams/3f0b031d-c9db-40a6-bb5a-3413252cc498/content#page=59',
    note: 'This is the specific statutory Schedule I form under the Punjab Rent Act. It is not a general rent agreement for every Indian state. Registration fields are intentionally left for the registering authority.',
    fields: [
      {section:'Parties and premises'},
      {name:'landlord',label:'Owner / authorised attorney / landlord name',required:true,full:true},
      {name:'landlordAddress',label:'Landlord address',required:true,full:true},
      {name:'tenant',label:'Lessee / tenant name',required:true,full:true},
      {name:'tenantAddress',label:'Tenant address',required:true,full:true},
      {name:'premises',label:'Premises address / description',required:true,full:true,area:'textarea'},
      {section:'Tenancy terms'},
      {name:'date',label:'Agreement date',type:'date',required:true},
      {name:'term',label:'Tenancy period',required:true,placeholder:'11'},
      {name:'termUnit',label:'Period unit',type:'select',required:true,options:['months','years']},
      {name:'rent',label:'Starting monthly rent (₹)',type:'number',required:true},
      {name:'maintenance',label:'Maintenance charge per month (₹)',type:'text',required:true,readonly:true,hint:'Auto-calculated at 10% of rent under section 8(1)(a) of the Punjab Rent Act.'},
      {name:'dueDay',label:'Rent and charges payable by day',required:true,placeholder:'5th'},
      {name:'paymentTiming',label:'Payment timing',type:'select',required:true,options:['in advance','the following month']},
      {name:'increaseDate1',label:'First 5% yearly increase date',required:true,type:'date'},
      {name:'increaseDate2',label:'Second 5% yearly increase date',required:true,type:'date'},
      {name:'cpiFrom',label:'CPI period from',required:true,type:'date'},
      {name:'cpiTo',label:'CPI period to',required:true,type:'date'},
      {name:'vacateDate',label:'Contract expiry / vacant possession date',required:true,type:'date'},
      {section:'Signing'},
      {name:'executionPlace',label:'Place of execution',required:true},
      {name:'tenantSign',label:'Tenant / lessee signature name',required:true},
      {name:'landlordSign',label:'Landlord signature name',required:true},
      {check:'I understand this is the Punjab statutory Schedule I form and I have selected Punjab as the applicable source jurisdiction.'}
    ]
  },
  agreement: {
    title: 'Agreement to Sell',
    source: 'Himachal Pradesh · NGDRS Agreement to Sell Fillable Model · 2017 example',
    url: 'https://ngdrs.gov.in/NGDRS_Website/templates/himachal_pradesh/AgreementToSell_Fillable.pdf',
    note: 'Himachal Pradesh NGDRS reference model (2017 example). Its 11 conditions include Himachal agricultural-land eligibility and default remedies. The generator follows that clause sequence in source-based wording; those provisions may not apply elsewhere.',
    fields: [
      {section:'Execution details'},
      {name:'place',label:'Place of execution',required:true,placeholder:'Shimla'},
      {name:'date',label:'Date of agreement',type:'date',required:true},
      {section:'Seller / First Party'},
      {name:'seller',label:'Seller full name',required:true},
      {name:'sellerParent',label:'Father / spouse name'},
      {name:'sellerAddress',label:'Seller full address',required:true,full:true},
      {section:'Purchaser / Second Party'},
      {name:'buyer',label:'Purchaser full name',required:true},
      {name:'buyerParent',label:'Father / spouse name'},
      {name:'buyerAddress',label:'Purchaser full address',required:true,full:true},
      {name:'buyerEligibility',label:'HP agricultural-land eligibility statement',required:true,placeholder:'Enter the applicable declaration or N/A',full:true,hint:'The source model contains a Himachal-specific agriculturist eligibility clause. Seek legal advice before marking N/A.'},
      {section:'Property and payment'},
      {name:'propertyDescription',label:'Property description',required:true,full:true,area:'textarea'},
      {name:'revenueRef',label:'Revenue / survey record reference',required:true,full:true},
      {name:'location',label:'Village, tehsil and district',required:true,full:true},
      {name:'totalAmount',label:'Total agreed consideration (₹)',type:'number',required:true},
      {name:'totalWords',label:'Total amount in words',required:true},
      {name:'advanceAmount',label:'Advance received (₹)',type:'number',required:true},
      {name:'advanceWords',label:'Advance amount in words',required:true},
      {name:'balanceAmount',label:'Balance payable at sale deed registration (₹)',type:'number',required:true},
      {name:'saleDeedDeadline',label:'Period within which sale deed will be executed',required:true,placeholder:'90 days from this agreement'},
      {name:'witness1',label:'Witness 1 name / address',required:true,full:true},
      {name:'witness2',label:'Witness 2 name / address',required:true,full:true},
      {check:'I understand the model contains source-specific provisions on buyer default, seller default and specific performance, which should be reviewed by an advocate.'}
    ]
  },
  gift: {
    title: 'Gift Deed',
    source: 'Himachal Pradesh · NGDRS Gift Deed Fillable Model · 2017 example',
    url: 'https://ngdrs.gov.in/NGDRS_Website/templates/himachal_pradesh/GiftDeed_Fillable.pdf',
    note: 'Himachal Pradesh NGDRS reference model (2017 example). It includes close-relative and Himachal agriculturist-family recitals, possession, mutation and tax/liability conditions. Use only after current legal review.',
    fields: [
      {section:'Execution details'},
      {name:'place',label:'Place of execution',required:true,placeholder:'Shimla'},
      {name:'date',label:'Date of gift deed',type:'date',required:true},
      {section:'Donor / First Party'},
      {name:'donor',label:'Donor full name',required:true},
      {name:'donorParent',label:'Father / spouse name'},
      {name:'donorAddress',label:'Donor full address',required:true,full:true},
      {section:'Donee / Second Party'},
      {name:'donee',label:'Donee full name',required:true},
      {name:'doneeParent',label:'Father / spouse name'},
      {name:'doneeAddress',label:'Donee full address',required:true,full:true},
      {name:'relationship',label:'Relationship between donor and donee',required:true},
      {name:'eligibility',label:'Source-template eligibility / relationship recital',required:true,full:true,placeholder:'Enter facts applicable to this transfer or state N/A after legal review'},
      {section:'Gifted property'},
      {name:'propertyDescription',label:'Description of gifted property',required:true,full:true,area:'textarea'},
      {name:'revenueRef',label:'Revenue / survey record reference',required:true,full:true},
      {name:'location',label:'Village, tehsil and district',required:true,full:true},
      {name:'area',label:'Area / measurement',required:true},
      {name:'landValue',label:'Value of land (₹)',type:'number',required:true},
      {name:'stampValue',label:'E-stamp / stamp value (₹)'},
      {name:'circleRate',label:'Circle rate per unit'},
      {name:'possessionDate',label:'Date possession handed over',type:'date',required:true},
      {name:'roadDistance',label:'Distance from link road',type:'select',required:true,placeholder:'Select applicable distance',options:['Does not fall within 1,000 metres','Falls within 1,000 metres','Not applicable / verify locally']},
      {name:'witness1',label:'Witness 1 name / address',required:true,full:true},
      {name:'witness2',label:'Witness 2 name / address',required:true,full:true},
      {check:'I confirm this is a voluntary gift without monetary consideration and that the donee accepts the gift. I understand the source-specific conditions require legal review.'}
    ]
  }
};

function esc(value){return String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function niceDate(value){if(!value)return '________________';const d=new Date(value+'T00:00:00');return d.toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'});}
function fmtINR(value){const n=Number(value);return Number.isFinite(n)?n.toLocaleString('en-IN',{maximumFractionDigits:2}):'________________';}
function fieldHtml(field){
  if(field.section)return `<div class="form-section-title">${esc(field.section)}</div>`;
  if(field.check)return `<label class="check-field"><input type="checkbox" name="__confirm" required><span>${esc(field.check)}</span></label>`;
  const id='f-'+field.name;
  const req=field.required?'required':'';
  let input='';
  if(field.type==='select') input=`<select id="${id}" name="${field.name}" ${req}>${field.placeholder?`<option value="" selected disabled>${esc(field.placeholder)}</option>`:''}${field.options.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select>`;
  else if(field.area==='textarea') input=`<textarea id="${id}" name="${field.name}" ${req} placeholder="${esc(field.placeholder||'')}"></textarea>`;
  else input=`<input id="${id}" name="${field.name}" type="${field.type||'text'}" ${req} ${field.readonly?'readonly':''} placeholder="${esc(field.placeholder||'')}" ${field.type==='number'?'min="0" step="0.01"':''}>`;
  return `<div class="field ${field.full?'full':''}"><label for="${id}">${esc(field.label)}${field.required?' *':''}</label>${input}${field.hint?`<small class="hint">${esc(field.hint)}</small>`:''}</div>`;
}
function createDocument(type){
  activeType=type;const def=sources[type];if(!def)return;
  $('#builder-title').textContent=`Generate ${def.title}`;
  $('#builder-subtitle').textContent='Enter the particulars. The document will be prepared here, on the same website.';
  $('#builder-source').innerHTML=`<b>Source template: ${esc(def.source)}</b>${esc(def.note)} <a href="${def.url}" target="_blank" rel="noopener">Open original source ↗</a>`;
  $('#form-fields').innerHTML=def.fields.map(fieldHtml).join('');
  form.reset();
  if(type==='rent'){
    const rent=$('[name="rent"]');const maintenance=$('[name="maintenance"]');
    const update=()=>{const n=Number(rent.value||0);maintenance.value=n>0?(n*.10).toFixed(2):'';};
    rent.addEventListener('input',update);
  }
  if(type==='agreement'){
    const total=$('[name="totalAmount"]'),advance=$('[name="advanceAmount"]'),balance=$('[name="balanceAmount"]');
    const update=()=>{if(total.value!==''&&advance.value!=='')balance.value=Math.max(0,Number(total.value)-Number(advance.value)).toFixed(2);};
    total.addEventListener('input',update);advance.addEventListener('input',update);
  }
  modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
}
function closeBuilder(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';}
function field(data,name){return esc(data[name]||'________________');}
function section(title){return `<h2>${esc(title)}</h2>`;}
function clause(num,text){return `<div class="doc-clause"><b>${num}.</b><div>${text}</div></div>`;}
function party(name,parent,address){return `${esc(name)}${parent?`, ${esc(parent)}`:''}, residing at ${esc(address)}`;}
function commonDocStart(title,source,sourceUrl,place,date,extra=''){
 return `<article class="legal-document"><div class="doc-disclaimer"><b>IMPORTANT — REFERENCE DRAFT ONLY.</b> This document is generated from a state-specific public model or statutory form. It is not legal advice or a government-issued final instrument. Consult an advocate and verify the current law, stamp duty, registration and local requirements before signing or use.</div><h1>${title}</h1><div class="subheading">SOURCE-BASED DOCUMENT DRAFT · ${esc(source)}</div>${extra}<p>This document is prepared at <b>${field({place},'place')}</b> on <b>${niceDate(date)}</b>.</p>`;
}
function saleHtml(d){
 const src=sources.sale;
 let h=commonDocStart('DEED OF SALE',src.source,src.url,d.place,d.date,`<p><b>Seller / First Party:</b> ${party(d.seller,d.sellerParent,d.sellerAddress)}.</p><p><b>Purchaser / Second Party:</b> ${party(d.buyer,d.buyerParent,d.buyerAddress)}.</p><p><b>PAN particulars:</b> Seller ${field(d,'sellerPan')}; Purchaser ${field(d,'buyerPan')}.</p>`);
 h+=`<p><b>WHEREAS</b> the Seller states that the Seller is the owner in possession of the property described in the Schedule below, as reflected in the stated revenue records; and the Seller represents that the Seller has the right to convey the property to the Purchaser.</p><p><b>AND WHEREAS</b> the parties have agreed to the sale for a total consideration of ₹ ${fmtINR(d.saleAmount)} (${field(d,'saleWords')}), receipt of which the Seller acknowledges as full and final payment, as confirmed by the Purchaser's payment particulars: ${field(d,'paymentReference')}.</p><p><b>Himachal source-template eligibility recital:</b> ${field(d,'buyerEligibility')}.</p>${section('NOW THIS DEED OF SALE WITNESSES AS FOLLOWS')}`;
 const terms=[
  `The Seller records that vacant and peaceful possession of the sold property has been delivered to the Purchaser on ${niceDate(d.possessionDate)}. The distance from the National Highway, State Highway or other link road is recorded as ${field(d,'roadDistance')}.`,
  'For the stated sale consideration, the Seller absolutely conveys the scheduled property to the Purchaser, together with its easements and appurtenant rights, for the Purchaser to hold, use and enjoy without interference by the Seller or persons claiming through the Seller. The Purchaser may further sell or convey the property, subject to law.',
  'If a defect in the Seller’s title to the property is found, the Seller shall make good the loss suffered by the Purchaser.',
  'The Seller undertakes to indemnify the Purchaser if any defect in the title to the property is found.',
  'The Purchaser bears the stamp-paper, service-charge and registration expenses recorded in the source model, subject to the applicable current stamp and registration law.',
  'The Seller declares that the property is free from encumbrances, liens, charges, mortgages, leases, court or other attachments, pending proceedings, acquisition or requisition proceedings, minor’s claims and adverse third-party claims that could prejudice the Purchaser.',
  'The Purchaser is entitled to use the usual paths, easementary rights and appurtenances and the rights relating to access and construction attached to the property, subject to applicable law.',
  'The Seller shall take steps to have mutation entered and attested in the relevant revenue records and records no objection if the mutation or ownership entry is attested in favour of the Purchaser in the Seller’s absence, where permitted.',
  'Charges, taxes, dues, cesses, rates and levies relating to the property up to the execution date are payable by the Seller; those arising after that date are payable by the Purchaser. The Seller shall indemnify the Purchaser against past dues or liabilities.',
  'The Seller and the Seller’s heirs, executors, administrators, legal representatives and assigns shall retain no right, title, interest or claim in the property and shall not interfere with or enter upon it or make a claim arising before or after execution.',
  'All earlier written or oral agreements and understandings concerning the sale come to an end on execution of this sale deed, and the Seller is left with no right, title, interest or claim in the property.',
  'The Purchaser becomes the sole and absolute owner of the property with rights of ownership, possession and enjoyment, and may deal with or dispose of it as permitted by law without obstruction from the Seller or anyone claiming through the Seller.',
  'The Seller and Purchaser state that they execute this deed without mental infirmity, undue influence or pressure from any person.'
 ];
 terms.forEach((t,i)=>h+=clause(i+1,esc(t)));
 h+=`<div class="schedule-title">SCHEDULE OF PROPERTY</div><div class="property-schedule"><p><b>Property type:</b> ${field(d,'propertyType')}</p><p><b>Description:</b> ${field(d,'propertyDescription')}</p><p><b>Revenue record:</b> ${field(d,'revenueRef')}</p><p><b>Area:</b> ${field(d,'area')}</p><p><b>Village / locality:</b> ${field(d,'village')} &nbsp; <b>Tehsil:</b> ${field(d,'tehsil')} &nbsp; <b>District:</b> ${field(d,'district')}</p><p><b>Jamabandi / record year:</b> ${field(d,'jamabandi')}</p><p><b>Distance from road:</b> ${field(d,'roadDistance')}</p><p><b>Boundaries:</b> North: ${field(d,'north')}; South: ${field(d,'south')}; East: ${field(d,'east')}; West: ${field(d,'west')}.</p></div><p><b>Sale consideration:</b> ₹ ${fmtINR(d.saleAmount)} (${field(d,'saleWords')}). <b>Market value:</b> ${field(d,'marketValue')==='________________'?'________________':'₹ '+fmtINR(d.marketValue)}. <b>Circle rate:</b> ${field(d,'circleRate')}. <b>Stamp / e-stamp details:</b> ${field(d,'stampInfo')}.</p><p>IN WITNESS WHEREOF, the Seller and Purchaser have signed this deed on the date first written above.</p><div class="sign-grid"><div class="sign-line">${field(d,'seller')}<br><b>SELLER / FIRST PARTY</b></div><div class="sign-line">${field(d,'buyer')}<br><b>PURCHASER / SECOND PARTY</b></div></div><div class="witness-list"><b>WITNESSES</b><p>1. ${field(d,'witness1')}</p><p>2. ${field(d,'witness2')}</p></div>`;
 h+=sourceFoot(src.url,'Himachal Pradesh NGDRS Sale Deed Fillable Model (2016 example). The generated deed follows the 13 covenant topics in the source sequence using revised, source-faithful wording; the source PDF also includes separate ancillary affidavit / power-of-attorney material not generated here.');
 return h+'</article>';
}
function agreementHtml(d){
 const src=sources.agreement;
 let h=commonDocStart('AGREEMENT TO SELL',src.source,src.url,d.place,d.date,`<p><b>First Party / Seller:</b> ${party(d.seller,d.sellerParent,d.sellerAddress)}.</p><p><b>Second Party / Purchaser:</b> ${party(d.buyer,d.buyerParent,d.buyerAddress)}.</p><p><b>WHEREAS</b> the Seller states ownership and possession of the property described below under the relevant revenue record, and the parties have agreed that the Seller will sell and the Purchaser will purchase it.</p>`);
 h+=`<p><b>Consideration:</b> ₹ ${fmtINR(d.totalAmount)} (${field(d,'totalWords')}). The Seller acknowledges receipt of an advance of ₹ ${fmtINR(d.advanceAmount)} (${field(d,'advanceWords')}). The balance of ₹ ${fmtINR(d.balanceAmount)} is payable by the Purchaser at the time of registration of the sale deed. The parties intend to execute the sale deed within ${field(d,'saleDeedDeadline')}.</p><p><b>Property:</b> ${field(d,'propertyDescription')}. <b>Revenue reference:</b> ${field(d,'revenueRef')}. <b>Location:</b> ${field(d,'location')}.</p><p><b>Himachal source-template eligibility recital:</b> ${field(d,'buyerEligibility')}.</p>${section('TERMS AND CONDITIONS')}`;
 const terms=[
  'The property agreed to be sold is represented by the Seller as being free from encumbrances, charges, claims, mortgages, litigation and any other competing sale claim.',
  'The source model records that the Purchaser is a bona fide Himachali agriculturist entitled to purchase agricultural land in Himachal Pradesh and that the transfer will not leave the Purchaser landless. This recital must be completed only after verifying the current law and facts.',
  'The Seller confirms that no sale agreement has been made with another person for this property and undertakes not to make another sale agreement while this agreement is in force.',
  'The Purchaser bears the expenses for registration of the sale deed, subject to the applicable current law.',
  'If a defect in the Seller’s title is found, the Seller shall make good the loss suffered by the Purchaser.',
  'The Purchaser may have the sale deed registered in the Purchaser’s own name or in the name of another person, and the Seller records no objection, subject to applicable law.',
  'The Seller is responsible for handing over vacant possession of the property to the Purchaser at the time of execution of the sale deed.',
  'The Purchaser shall remain ready and willing to pay the full balance consideration and complete the sale within the agreed period. If the Seller fails to execute the sale deed without default by the Purchaser, the Purchaser may seek specific performance before a court of competent jurisdiction.',
  'If the Purchaser fails to complete registration of the sale deed due to financial inability, the source model gives the Seller a right to forfeit the advance, subject to applicable law and judicial review.',
  'If the Seller fails to execute the sale deed within the agreed period, the Purchaser may seek specific performance through court or claim twice the advance amount, subject to applicable law and judicial review.',
  'The parties state that this agreement is made with their free consent, without undue influence or pressure, and is intended to bind them and the persons represented by them as described in the source model.'
 ];
 terms.forEach((t,i)=>h+=clause(i+1,esc(t)));
 h+=`<p>IN WITNESS WHEREOF, the parties have signed this agreement at ${field(d,'place')} on ${niceDate(d.date)}.</p><div class="sign-grid"><div class="sign-line">${field(d,'seller')}<br><b>FIRST PARTY / SELLER</b></div><div class="sign-line">${field(d,'buyer')}<br><b>SECOND PARTY / PURCHASER</b></div></div><div class="witness-list"><b>WITNESSES</b><p>1. ${field(d,'witness1')}</p><p>2. ${field(d,'witness2')}</p></div>`;
 h+=sourceFoot(src.url,'Himachal Pradesh NGDRS Agreement to Sell Fillable Model (2017 example). The 11 source conditions are retained in sequence using revised wording; the purchaser-eligibility recital and default remedies require specific legal review.');
 return h+'</article>';
}
function giftHtml(d){
 const src=sources.gift;
 let h=commonDocStart('DEED OF GIFT',src.source,src.url,d.place,d.date,`<p><b>First Party / Donor:</b> ${party(d.donor,d.donorParent,d.donorAddress)}.</p><p><b>Second Party / Donee:</b> ${party(d.donee,d.doneeParent,d.doneeAddress)}.</p><p><b>Relationship:</b> ${field(d,'relationship')}. <b>Source-template recital:</b> ${field(d,'eligibility')}.</p><p><b>WHEREAS</b> the Donor states ownership and possession of the property described below and desires to gift it voluntarily to the Donee out of love and affection, and the Donee agrees to accept the gift.</p>`);
 h+=`<p><b>Gift property:</b> ${field(d,'propertyDescription')}. <b>Revenue reference:</b> ${field(d,'revenueRef')}. <b>Location:</b> ${field(d,'location')}. <b>Area:</b> ${field(d,'area')}. <b>Distance from link road:</b> ${field(d,'roadDistance')}.</p><p><b>Land value:</b> ₹ ${fmtINR(d.landValue)}. <b>Stamp value:</b> ${field(d,'stampValue')==='________________'?'________________':'₹ '+fmtINR(d.stampValue)}. <b>Circle rate:</b> ${field(d,'circleRate')}.</p><p>The gift is made voluntarily and without monetary consideration. The Donee accepts the gift.</p>${section('TERMS AND CONDITIONS')}`;
 const terms=[
  `The Donor records that vacant possession of the gifted property has been delivered to the Donee and that the source model records the property's distance from the link road as ${field(d,'roadDistance')}.`,
  'The Donor shall take steps to have mutation entered in the relevant revenue records and records no objection if mutation of the gifted property is attested in favour of the Donee in the Donor’s absence, where permitted.',
  'The Donor declares that the gifted property is free from encumbrances, charges, claims and litigation and that the Donor has sufficient right to make the gift.',
  'The Donee may construct, develop and use the gifted property and, where permitted, obtain finance from a bank, financial institution, society or government department or sell the property.',
  'The Donee may use the gifted property in any manner permitted by applicable law and the conditions attached to the property.',
  'The Donor and the Donor’s legal heirs shall not seek to reclaim the gifted property or assert a future claim to it after the transfer, subject to applicable law.',
  'The Donee bears the stamp duty and registration charges as allocated in the source model, subject to current law.',
  'The Donee / second party is responsible for taxes and liabilities relating to the property, including any applicable income-tax liability, to the extent imposed by law.',
  'The Donor and Donee state that they execute and accept this deed without mental infirmity, undue influence or pressure from any person.',
  'The parties state that no monetary or financial consideration has passed between them for this gift.'
 ];
 terms.forEach((t,i)=>h+=clause(i+1,esc(t)));
 h+=`<p>IN WITNESS WHEREOF, the Donor has executed this deed and the Donee has accepted the gift on the date first written above.</p><div class="sign-grid"><div class="sign-line">${field(d,'donor')}<br><b>DONOR / FIRST PARTY</b></div><div class="sign-line">${field(d,'donee')}<br><b>DONEE / SECOND PARTY</b></div></div><div class="witness-list"><b>WITNESSES</b><p>1. ${field(d,'witness1')}</p><p>2. ${field(d,'witness2')}</p></div>`;
 h+=sourceFoot(src.url,'Himachal Pradesh NGDRS Gift Deed Fillable Model (2017 example). The generated draft follows the 10 conditions in the source sequence using revised wording; close-relative and Himachali agriculturist-family recitals remain state-specific and must be verified.');
 return h+'</article>';
}
function rentHtml(d){
 const src=sources.rent;
 let h=commonDocStart('AGREEMENT',src.source,src.url,d.executionPlace,d.date,`<p>This agreement is made between <b>${field(d,'landlord')}</b>, Owner / Authorised Attorney / Landlord of ${field(d,'landlordAddress')}, and <b>${field(d,'tenant')}</b>, Lessee (Tenant) of ${field(d,'tenantAddress')}, on ${niceDate(d.date)} for letting out the premises described as <b>${field(d,'premises')}</b>.</p><p class="subheading">FORM OF AGREEMENT — SCHEDULE I (SEE SECTION 4)</p><p><i>Source direction: to be typed on bond paper in three copies, one each for the Landlord, the Tenant and the Registering Authority.</i></p>`);
 const maintenance=Number(d.maintenance||0).toFixed(2);
 const terms=[
  `The tenancy will be for a period of ${field(d,'term')} ${field(d,'termUnit')}.`,
  `The starting rent will be ₹ ${fmtINR(d.rent)} per month.`,
  `The maintenance charges at ₹ ${maintenance} per month will also be paid along with rent.`,
  'The property tax will be paid by the tenant.',
  'The day-to-day repairs listed in Part B of Schedule II will be the responsibility of the tenant.',
  'Repairs to damages listed in Part A of Schedule II will be carried out by the landlord unless caused by the negligence of the tenant.',
  `The rent and other payable charges will be paid by the ${field(d,'dueDay')} day of the month ${field(d,'paymentTiming')}.`,
  'The tenant will have the option to vacate the premises by giving three months’ notice.',
  `The rent will be increased by five per cent per year on ${niceDate(d.increaseDate1)} and ${niceDate(d.increaseDate2)}; the third increase will be proportionate to the increase in the wholesale Consumer Price Index over the three-year period from ${niceDate(d.cpiFrom)} to ${niceDate(d.cpiTo)}.`,
  `The tenant agrees to hand over vacant possession of the premises on expiry of the contracted period, i.e. ${niceDate(d.vacateDate)}.`,
  'The electricity and water bills will be paid by the tenant.',
  'Both the landlord and the tenant agree to abide by the conditions of the Punjab Rent Act, 1995.'
 ];
 terms.forEach((t,i)=>h+=clause(`(${['i','ii','iii','iv','v','vi','vii','viii','ix','x','xi','xii'][i]})`,esc(t)));
 h+=`<p>The maintenance amount is shown at 10% of the starting rent based on section 8(1)(a) of the Punjab Rent Act. Property-tax related charges and other payable amounts should be checked under the Act and the facts of the tenancy.</p><div class="sign-grid"><div class="sign-line">${field(d,'tenantSign')}<br><b>TENANT / LESSEE</b></div><div class="sign-line">${field(d,'landlordSign')}<br><b>LANDLORD</b></div></div><div class="authority-block"><b>REGISTRATION — FOR REGISTERING AUTHORITY</b><p>This agreement is presented for registration before me in the office of the Registering Authority by __________________ Landlord and __________________ Tenant jointly on day of __________ Year at __________.</p><p>The contents of this deed have been read over and explained to the executants, who admit the execution of this agreement to be correct as agreed to.</p><p>Registered at Sr. No. __________ at pages __________ and Book No. __________.</p><p>Dated: __________________ &nbsp;&nbsp; Registering Authority: __________________</p></div><div class="schedule-title">SCHEDULE II — REPAIRS & RESPONSIBILITY (SOURCE SUMMARY)</div><p><b>Part A — Landlord:</b> structural repairs except tenant-caused damage; periodic whitewashing and painting; plumbing pipes when necessary; internal and external wiring and related maintenance.</p><p><b>Part B — Tenant:</b> day-to-day fittings and fixture repairs, drainage, sanitary fixtures, geyser and circuit breakers, switches and sockets, kitchen fixtures, locks, flynets, glass panels, garden/open-space upkeep and removal of plant growth from roof and walls.</p>`;
 h+=sourceFoot(src.url,'Exact Schedule I field structure and core terms are taken from the Punjab Rent Act, 1995 as compiled by India Code up to 15 September 2025. Registration particulars are intentionally left blank for the authority.');
 return h+'</article>';
}
function sourceFoot(url,note){return `<div class="source-foot"><b>Source:</b> <a href="${url}" target="_blank" rel="noopener">Open original government source</a>. ${esc(note)}<br><b>Scope:</b> This is a source-structured draft, not a word-for-word reproduction, notarised, certified, executed or registered instrument. Confirm jurisdiction, title, stamp duty, registration, declarations and current amendments with an advocate and the relevant Sub-Registrar before use.</div>`;}
function generateHtml(type,data){if(type==='sale')return saleHtml(data);if(type==='rent')return rentHtml(data);if(type==='agreement')return agreementHtml(data);if(type==='gift')return giftHtml(data);return '';}
form.addEventListener('submit',e=>{
 e.preventDefault();
 if(!form.reportValidity())return;
 const fd=new FormData(form);const data=Object.fromEntries(fd.entries());
 if(!data.__confirm){toast('Please confirm the source and legal-scope notice.');return;}
 if(activeType==='sale'&&!$('#f-buyerEligibility').value.trim()){toast('Complete the Himachal Pradesh eligibility recital or enter N/A after legal advice.');return;}
 if(activeType==='agreement'){
   const total=Number(data.totalAmount),advance=Number(data.advanceAmount),balance=Number(data.balanceAmount);
   if(advance>total||Math.abs(total-advance-balance)>0.02){toast('Check the total, advance and balance amounts.');return;}
 }
 currentData=data;currentHtml=generateHtml(activeType,data);
 $('#document-output').innerHTML=currentHtml;
 closeBuilder();previewView.classList.add('open');previewView.setAttribute('aria-hidden','false');window.scrollTo(0,0);
});
function backToWebsite(){previewView.classList.remove('open');previewView.setAttribute('aria-hidden','true');window.scrollTo(0,0);}
function editCurrent(){backToWebsite();createDocument(activeType);Object.entries(currentData||{}).forEach(([k,v])=>{const el=$(`[name="${k}"]`,form);if(el)el.value=v;});const cb=$('[name="__confirm"]',form);if(cb)cb.checked=true;}
function downloadWord(){
 const css=`body{font-family:Georgia,'Times New Roman',serif;font-size:12pt;line-height:1.65;margin:1in;color:#111}.doc-disclaimer{font:9pt Arial;border:1px solid #ddd;padding:10px}.legal-document h1{text-align:center;letter-spacing:2px}.subheading{text-align:center;font:9pt Arial}.doc-clause{margin:8px 0}.property-schedule,.authority-block{border:1px solid #222;padding:12px}.sign-grid{display:flex;gap:55px;margin-top:40px}.sign-line{border-top:1px solid #222;width:45%;padding-top:6px}.source-foot{font:8pt Arial;border-top:1px solid #aaa;margin-top:25px;padding-top:10px}`;
 const html=`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${currentHtml}</body></html>`;
 const blob=new Blob(['\ufeff',html],{type:'application/msword'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`DocuEase-${sources[activeType].title.replaceAll(' ','-')}-Draft.doc`;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);toast('Word-compatible document downloaded.');
}
function printPdf(){window.print();}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),3000);}

$$('[data-create]').forEach(btn=>btn.addEventListener('click',()=>createDocument(btn.dataset.create)));
$('#close-builder').addEventListener('click',closeBuilder);$('#cancel-builder').addEventListener('click',closeBuilder);
$$('[data-close="true"]').forEach(el=>el.addEventListener('click',closeBuilder));
$('#back-home').addEventListener('click',backToWebsite);$('#edit-details').addEventListener('click',editCurrent);$('#download-word').addEventListener('click',downloadWord);$('#print-pdf').addEventListener('click',printPdf);
$('#menu-toggle').addEventListener('click',()=>$('.nav-links').classList.toggle('open'));
$$('.nav-link').forEach(link=>link.addEventListener('click',()=>{$$('.nav-link').forEach(x=>x.classList.remove('active'));link.classList.add('active');$('.nav-links').classList.remove('open')}));
window.addEventListener('keydown',e=>{if(e.key==='Escape'){closeBuilder();backToWebsite();}});
// Keep this prototype local: values are never sent to a server.
