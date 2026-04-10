let currentStep = 1;
const totalSteps = 4;

const GEMINI_KEY = "AIzaSyA3czrIyQzg1tV1pZlcpIaF1fR4fUrm0o8";

const stepLabels = [
  'Personal information',
  'Work experience',
  'Education & Skills',
  'Finalize & Download'
];

const stepHints = [
  'Start with the basics. This will appear at the top of your resume.',
  'Add your work history. List your most recent roles first.',
  'Add your education and the skills that make you stand out.',
  'Your resume is ready — review and download as PDF.'
];

const stepPercents = [25, 50, 75, 100];

const btnNext = document.getElementById('btn-next');
const btnBack = document.getElementById('btn-back');

function goToStep(n) {
  const old = document.getElementById('step-' + currentStep);
  old.style.display = 'none';
  old.classList.remove('step-enter');

  currentStep = n;

  const el = document.getElementById('step-' + currentStep);
  el.style.display = 'block';
  void el.offsetWidth; // trigger reflow for animation
  el.classList.add('step-enter');

  document.getElementById('step-badge').textContent = 'Step ' + currentStep + ' of ' + totalSteps;
  document.getElementById('step-pct').textContent   = stepPercents[currentStep - 1] + '% complete';
  document.getElementById('form-title').textContent = stepLabels[currentStep - 1];
  document.getElementById('form-hint').textContent  = stepHints[currentStep - 1];
  document.getElementById('progress-fill').style.width = stepPercents[currentStep - 1] + '%';

  btnBack.style.visibility = currentStep > 1 ? 'visible' : 'hidden';

  btnNext.innerHTML = currentStep === totalSteps
    ? 'Download PDF <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
    : 'Continue <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>';

  document.querySelectorAll('.nav-step').forEach((el, i) => {
    el.classList.remove('active', 'done');
    if (i + 1 === currentStep) el.classList.add('active');
    if (i + 1 < currentStep)  el.classList.add('done');
  });
}

btnNext.addEventListener('click', () => { if (currentStep < totalSteps) goToStep(currentStep + 1); });
btnBack.addEventListener('click', () => { if (currentStep > 1) goToStep(currentStep - 1); });


function liveUpdate(inputId, previewId, transform) {
  const input   = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  if (!input || !preview) return;
  input.addEventListener('input', () => {
    const val = input.value.trim();
    preview.textContent = transform ? transform(val) : (val || preview.textContent);
  });
}

liveUpdate('fname', 'preview-name', v => {
  const last = document.getElementById('lname').value.trim();
  return (v + ' ' + last).trim() || 'Your Name';
});
liveUpdate('lname', 'preview-name', v => {
  const first = document.getElementById('fname').value.trim();
  return (first + ' ' + v).trim() || 'Your Name';
});
liveUpdate('jobtitle', 'preview-title');
liveUpdate('email',    'preview-email');
liveUpdate('phone',    'preview-phone');
liveUpdate('location', 'preview-location');
liveUpdate('summary',  'preview-summary');


document.getElementById('skill-input').addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && this.value.trim()) {
    e.preventDefault();
    const tag = document.createElement('div');
    tag.className = 'skill-tag';
    tag.innerHTML = this.value.trim() + ' <button onclick="this.parentElement.remove()">x</button>';
    document.getElementById('skills-tags').appendChild(tag);
    this.value = '';
  }
});


async function callGemini(prompt) {
  const res = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + GEMINI_KEY,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    }
  );
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.candidates[0].content.parts[0].text.trim();
}

function setLoading(loadingId, btnId, isLoading) {
  document.getElementById(loadingId).classList.toggle('show', isLoading);
  document.getElementById(btnId).style.display = isLoading ? 'none' : 'inline-flex';
}


document.getElementById('btn-ai-summary').addEventListener('click', async () => {
  const name     = (document.getElementById('fname').value + ' ' + document.getElementById('lname').value).trim();
  const title    = document.getElementById('jobtitle').value.trim();
  const existing = document.getElementById('summary').value.trim();

  if (!title) { alert('Please enter your target job title first.'); return; }

  setLoading('loading-summary', 'btn-ai-summary', true);
  try {
    const prompt = `Write a short, professional resume summary (3 sentences max) for a person named ${name || 'the candidate'} applying for a ${title} role. ${existing ? 'Use this as context: ' + existing : ''} Return only the summary text, no labels or quotes.`;
    const result = await callGemini(prompt);
    document.getElementById('summary').value = result;
    document.getElementById('preview-summary').textContent = result;
  } catch (e) {
    alert('AI error: ' + e.message);
  } finally {
    setLoading('loading-summary', 'btn-ai-summary', false);
  }
});


document.getElementById('btn-ai-bullets').addEventListener('click', async () => {
  const bullets = document.getElementById('exp-bullets').value.trim();
  const title   = document.getElementById('jobtitle').value.trim();

  if (!bullets) { alert('Please write some bullet points first.'); return; }

  setLoading('loading-bullets', 'btn-ai-bullets', true);
  try {
    const prompt = `Rewrite these resume bullet points to sound professional, impactful, and results-focused for a ${title || 'professional'} role. Start each bullet with a strong action verb. Return only the rewritten bullets, one per line, no extra text:\n\n${bullets}`;
    const result = await callGemini(prompt);
    document.getElementById('exp-bullets').value = result;
  } catch (e) {
    alert('AI error: ' + e.message);
  } finally {
    setLoading('loading-bullets', 'btn-ai-bullets', false);
  }
});

document.getElementById('btn-ai-skills').addEventListener('click', async () => {
  const title = document.getElementById('jobtitle').value.trim();

  if (!title) { alert('Please enter your target job title on Step 1 first.'); return; }

  setLoading('loading-skills', 'btn-ai-skills', true);
  try {
    const prompt = `List 6 relevant professional skills for a ${title} role. Return only a comma-separated list of skill names, nothing else. Example format: HTML/CSS, JavaScript, React, Git, Figma, REST APIs`;
    const result = await callGemini(prompt);
    const skills = result.split(',').map(s => s.trim()).filter(Boolean);
    const container = document.getElementById('skills-tags');
    skills.forEach(skill => {
      const tag = document.createElement('div');
      tag.className = 'skill-tag';
      tag.innerHTML = skill + ' <button onclick="this.parentElement.remove()">x</button>';
      container.appendChild(tag);
    });
  } catch (e) {
    alert('AI error: ' + e.message);
  } finally {
    setLoading('loading-skills', 'btn-ai-skills', false);
  }

  
});

// Inject print styles once when page loads
const printStyles = document.createElement('style');
printStyles.innerHTML = `
  @media print {
    @page {
      size: A4;
      margin: 0;
    }
 
    body * { visibility: hidden; }
 
    .resume-doc,
    .resume-doc * { visibility: visible; }
 
    .resume-doc {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      border-radius: 0;
      box-shadow: none;
      border: none;
      max-width: 100%;
    }
  }
`;
document.head.appendChild(printStyles);
 
// Wire the Download PDF button
document.querySelector('.btn-toolbar.primary').addEventListener('click', () => {
  window.print();
});
 
// Also wire the Step 4 "Download PDF" button (btn-next on last step)
btnNext.addEventListener('click', () => {
  if (currentStep === totalSteps) {
    window.print();
  }
});

