const STORE_KEY = "amory-ai-projects-v1";
let projects = loadProjects();
let currentId = null;
let deferredInstallPrompt = null;

const $ = (id) => document.getElementById(id);
function loadProjects(){ try{return JSON.parse(localStorage.getItem(STORE_KEY)||"[]")}catch{return []} }
function persist(){ localStorage.setItem(STORE_KEY,JSON.stringify(projects)); }
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
function showView(id){
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));
  document.querySelectorAll(".nav-item[data-view]").forEach(b=>b.classList.toggle("selected",b.dataset.view===id));
  window.scrollTo({top:0,behavior:"smooth"});
}
function newProject(prefill=""){
  currentId=null;$("editorHeading").textContent="مشروع جديد";$("projectName").value="";
  $("projectType").value="فيديو قصير";$("scriptText").value=prefill;
  $("scenesPanel").hidden=true;$("scenesList").innerHTML="";showView("editorView");
}
function openProject(id){
  const p=projects.find(x=>x.id===id);if(!p)return;
  currentId=id;$("editorHeading").textContent="تعديل المشروع";$("projectName").value=p.name;
  $("projectType").value=p.type;$("scriptText").value=p.script;
  $("scenesPanel").hidden=!p.scenes?.length;renderScenes(p.scenes||[]);showView("editorView");
}
function saveProject(){
  const name=$("projectName").value.trim(),script=$("scriptText").value.trim(),type=$("projectType").value;
  if(!name){toast("اكتب اسم المشروع الأول");$("projectName").focus();return}
  if(!script){toast("اكتب الفكرة أو السكريبت الأول");$("scriptText").focus();return}
  const now=new Date().toISOString();
  if(currentId){
    const p=projects.find(x=>x.id===currentId);Object.assign(p,{name,type,script,updatedAt:now});
  }else{
    currentId=crypto.randomUUID?crypto.randomUUID():String(Date.now());
    projects.unshift({id:currentId,name,type,script,scenes:[],createdAt:now,updatedAt:now});
  }
  persist();renderProjectLists();$("editorHeading").textContent="تعديل المشروع";toast("تم حفظ المشروع على هذا الجهاز");
}
function renderProjectLists(){
  const html=projects.map(p=>`<article class="project-card"><div class="project-icon">▤</div><div class="project-info"><b>${escapeHtml(p.name)}</b><small>${escapeHtml(p.type)} · ${new Date(p.updatedAt).toLocaleDateString("ar-EG")}</small></div><button class="open-project" data-open="${p.id}" aria-label="فتح المشروع">‹</button></article>`).join("");
  $("recentProjects").innerHTML=html;$("allProjects").innerHTML=html;
  $("emptyHome").hidden=projects.length>0;$("emptyProjects").hidden=projects.length>0;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function splitScenes(){
  const script=$("scriptText").value.trim();if(!script){toast("اكتب السكريبت الأول علشان نقسمه");return}
  const chunks=script.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
  const scenes=chunks.map((text,i)=>({title:`المشهد ${i+1}`,text}));
  renderScenes(scenes);$("scenesPanel").hidden=false;
  if(currentId){const p=projects.find(x=>x.id===currentId);if(p){p.scenes=scenes;persist()}}
  toast(`تم تقسيم النص إلى ${scenes.length} مشهد/مشاهد مبدئيًا`);
}
function renderScenes(scenes){
  $("scenesList").innerHTML=scenes.map(s=>`<article class="scene-card"><b>${escapeHtml(s.title)}</b><p>${escapeHtml(s.text)}</p></article>`).join("");
}
document.addEventListener("click",e=>{
  const open=e.target.closest("[data-open]");if(open){openProject(open.dataset.open);return}
  const view=e.target.closest("[data-view]");if(view){showView(view.dataset.view);return}
  const action=e.target.closest("[data-action]")?.dataset.action;
  if(action==="idea")newProject();
  if(action==="edit")newProject();
  if(action==="scenes")newProject();
  if(action==="projects")showView("projectsView");
});
$("newProjectBtn").addEventListener("click",()=>newProject());
$("navNew").addEventListener("click",()=>newProject());
$("allProjectsBtn").addEventListener("click",()=>showView("projectsView"));
$("saveProjectBtn").addEventListener("click",saveProject);
$("splitBtn").addEventListener("click",splitScenes);
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstallPrompt=e;$("installBtn").hidden=false});
$("installBtn").addEventListener("click",async()=>{if(!deferredInstallPrompt)return;deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;$("installBtn").hidden=true});
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
renderProjectLists();
