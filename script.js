let currentStep = 1;
  const totalSteps = 4;
  const stepLabels   = ['Personal information','Work experience','Education & Skills','Finalize & Download'];
  const stepHints    = ['Start with the basics. This will appear at the top of your resume.','Add your work history. List your most recent roles first.','Add your education and the skills that make you stand out.','Your resume is ready — review and download as PDF.'];
  const stepPercents = [25,50,75,100];
  const btnNext = document.getElementById('btn-next');
  const btnBack = document.getElementById('btn-back');

  function goToStep(n) {
    const old = document.getElementById('step-'+currentStep);
    old.style.display='none'; old.classList.remove('step-enter');
    currentStep=n;
    const el=document.getElementById('step-'+currentStep);
    el.style.display='block'; void el.offsetWidth; el.classList.add('step-enter');
    document.getElementById('step-badge').textContent='Step '+currentStep+' of '+totalSteps;
    document.getElementById('step-pct').textContent=stepPercents[currentStep-1]+'% complete';
    document.getElementById('form-title').textContent=stepLabels[currentStep-1];
    document.getElementById('form-hint').textContent=stepHints[currentStep-1];
    document.getElementById('progress-fill').style.width=stepPercents[currentStep-1]+'%';
    btnBack.style.visibility=currentStep>1?'visible':'hidden';
    btnNext.innerHTML=currentStep===totalSteps
      ?'Download PDF <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
      :'Continue <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>';
    document.querySelectorAll('.nav-step').forEach((el,i)=>{
      el.classList.remove('active','done');
      if(i+1===currentStep) el.classList.add('active');
      if(i+1<currentStep)   el.classList.add('done');
    });
  }

  btnNext.addEventListener('click',()=>{ if(currentStep<totalSteps) goToStep(currentStep+1); });
  btnBack.addEventListener('click',()=>{ if(currentStep>1) goToStep(currentStep-1); });

  function liveUpdate(inputId,previewId,transform){
    const input=document.getElementById(inputId);
    const preview=document.getElementById(previewId);
    if(!input||!preview) return;
    input.addEventListener('input',()=>{
      const val=input.value.trim();
      preview.textContent=transform?transform(val):(val||preview.textContent);
    });
  }

  liveUpdate('fname','preview-name',v=>{const last=document.getElementById('lname').value.trim();return(v+' '+last).trim()||'Your Name';});
  liveUpdate('lname','preview-name',v=>{const first=document.getElementById('fname').value.trim();return(first+' '+v).trim()||'Your Name';});
  liveUpdate('jobtitle','preview-title');
  liveUpdate('email','preview-email');
  liveUpdate('phone','preview-phone');
  liveUpdate('location','preview-location');
  liveUpdate('summary','preview-summary');

  document.getElementById('skill-input').addEventListener('keydown',function(e){
    if(e.key==='Enter'&&this.value.trim()){
      e.preventDefault();
      const tag=document.createElement('div');
      tag.className='skill-tag';
      const txt=this.value.trim();
      tag.innerHTML=txt+' <button onclick="this.parentElement.remove()">x</button>';
      document.getElementById('skills-tags').appendChild(tag);
      this.value='';
    }
  });