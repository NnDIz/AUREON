(() => {
  "use strict";
  const workspaces = [
    ["Dashboard","⌂"],["System Control","◈"],["Personalization","✧"],
    ["Startup Manager","↗"],["Performance","⌁"],["Disk Analyzer","▤"],
    ["PC Cleaner","⌫"],["Automation Studio","◇"],["Network","⌘"],
    ["Applications","▦"],["AUREON Assistant","◎"],["Data Recovery","↶"],
    ["Diagnostics","⌕"],["Backup & Recovery","⤺"],["File Manager","▧"],
    ["Security Center","⬡"],["Power Manager","ϟ"],["Organizer / Profiles","▣"],
    ["Notifications & Events","◉"],["Developer Tools","</>"],["Extensions & Settings","⚙"]
  ];
  const navigation=document.getElementById("navigation");
  const title=document.getElementById("page-title");
  const panelTitle=document.getElementById("panel-title");
  const description=document.getElementById("panel-description");

  function selectWorkspace(name){
    title.textContent=name;
    panelTitle.textContent=name==="Dashboard"?"Welcome to AUREON":name+" workspace";
    description.textContent=name==="Dashboard"
      ?"The desktop shell is online. Native Windows integrations will be connected through a restricted C++ bridge, with explicit permissions for actions that change your system."
      :"The "+name+" workspace is registered in the application navigation. Its real Windows capabilities will be added as an independently testable module.";
    navigation.querySelectorAll(".nav-item").forEach(button=>{
      const active=button.dataset.workspace===name;
      button.classList.toggle("active",active);
      button.setAttribute("aria-current",active?"page":"false");
    });
  }

  for(const [name,icon] of workspaces){
    const button=document.createElement("button");
    button.type="button";
    button.className="nav-item";
    button.dataset.workspace=name;
    const glyph=document.createElement("span");
    glyph.className="nav-icon";
    glyph.setAttribute("aria-hidden","true");
    glyph.textContent=icon;
    const label=document.createElement("span");
    label.textContent=name;
    button.append(glyph,label);
    button.addEventListener("click",()=>selectWorkspace(name));
    navigation.appendChild(button);
  }

  // Native actions stay unavailable until the C++ permission and audit layers exist.
  if(window.chrome&&window.chrome.webview){
    window.chrome.webview.postMessage({type:"ui-ready",version:"0.2.0"});
  }
  selectWorkspace("Dashboard");
})();
