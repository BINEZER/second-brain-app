// Firebase project config — from Firebase Console → Project settings → General → Your apps → SDK setup and configuration
// Replace every REPLACE_ME value before deploying.
firebase.initializeApp({
  apiKey: "AIzaSyBMdyvRf4ap3cdsUc5Y2O3W8P9E5uUP84E",
  authDomain: "second-brain-b97ba.firebaseapp.com",
  projectId: "second-brain-b97ba",
  storageBucket: "second-brain-b97ba.firebasestorage.app",
  messagingSenderId: "170549537239",
  appId: "1:170549537239:web:00c1631a8143ed1c26c392"
});
window.db = firebase.firestore();
window.sbSnapshotRef = function (docId) {
  var user = firebase.auth().currentUser;
  if (!user) throw new Error("Sign in is required before accessing private data.");
  return db.collection("users").doc(user.uid).collection("snapshots").doc(docId);
};

// All private cloud records live under the authenticated Firebase UID.
window.sbSnapshotRef = function (docId) {
  var user = firebase.auth().currentUser;
  if (!user) throw new Error("Sign in is required before accessing private data.");
  return db.collection("users").doc(user.uid).collection("snapshots").doc(docId);
};
