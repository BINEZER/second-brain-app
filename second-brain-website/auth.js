(function () {
  "use strict";
  var OWNER = "abenezerwale@gmail.com";
  var DOCS = ["primary", "project-flags", "life-binder"];
  function gate(message) {
    var el = document.getElementById("sb-auth-gate");
    if (!el) {
      var style = document.createElement("style");
      style.textContent = "#sb-auth-gate{position:fixed;inset:0;z-index:999999;display:grid;place-items:center;background:#f8fafc;padding:24px;font-family:Arial,sans-serif;color:#1e293b}#sb-auth-gate .panel{width:min(420px,100%);background:white;border:1px solid #e2e8f0;border-radius:18px;padding:32px;box-shadow:0 16px 48px #0f172a1a}#sb-auth-gate button{width:100%;padding:14px;border:0;border-radius:10px;background:#2563eb;color:white;font-weight:600;cursor:pointer}#sb-auth-gate p{line-height:1.5;color:#475569}";
      document.head.appendChild(style);
      el = document.createElement("div"); el.id = "sb-auth-gate";
      el.innerHTML = '<div class="panel"><h1>Second Brain</h1><p>Your workspace is private. Sign in with the owner Google account.</p><button id="sb-google-login">Continue with Google</button><p id="sb-auth-message"></p></div>';
      document.body.appendChild(el);
      el.querySelector("button").addEventListener("click", function () {
        var b=this; b.disabled=true; b.textContent="Connecting…";
        var p=new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({prompt:"select_account"});
        firebase.auth().signInWithPopup(p).catch(function(e){
          el.querySelector("#sb-auth-message").textContent =
            e.code==="auth/operation-not-allowed" ? "Google sign-in is not enabled in Firebase Authentication yet." : "Sign-in failed: "+(e.code||"please retry");
          b.disabled=false; b.textContent="Continue with Google";
        });
      });
    }
    el.querySelector("#sb-auth-message").textContent=message||"";
  }
  async function migrate(user) {
    var report=[];
    for (var id of DOCS) {
      var oldRef=db.collection("snapshots").doc(id);
      var newRef=db.collection("users").doc(user.uid).collection("snapshots").doc(id);
      var oldSnap=await oldRef.get(), newSnap=await newRef.get();
      if (!newSnap.exists && oldSnap.exists) {
        await newRef.set(oldSnap.data());
        newSnap=await newRef.get();
        if (!newSnap.exists || JSON.stringify(newSnap.data())!==JSON.stringify(oldSnap.data()))
          throw new Error("Verification failed for "+id+"; original record remains untouched.");
        report.push({id:id,status:"copied-and-verified"});
      } else report.push({id:id,status:newSnap.exists?"already-present":"no-cloud-source"});
    }
    localStorage.setItem("sb-security-migration-v1",JSON.stringify({email:user.email,uid:user.uid,completedAt:new Date().toISOString(),documents:report}));
  }
  window.SB_AUTH={start:function(onReady){
    gate("Sign in with "+OWNER+" to unlock your workspace.");
    firebase.auth().onAuthStateChanged(async function(user){
      if(!user){gate("Sign in with "+OWNER+" to unlock your workspace.");return;}
      if(!user.emailVerified || (user.email||"").toLowerCase()!==OWNER){
        await firebase.auth().signOut(); gate("Access denied. Use the verified owner Google account: "+OWNER+"."); return;
      }
      try {
        gate("Checking your workspace and preserving existing records…");
        await migrate(user);
        var el=document.getElementById("sb-auth-gate"); if(el)el.remove();
        onReady();
      } catch(e) { gate("Migration needs attention. Existing legacy records have not been deleted. "+(e.message||"")); }
    });
  }};
})();