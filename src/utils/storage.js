const PROFILE_KEY = 'skillscope-profile-v1';
export const loadProfile = () => {
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) || null; }
  catch { return null; }
};
export const saveProfile = (profile) => localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
export const clearProfile = () => localStorage.removeItem(PROFILE_KEY);
export const defaultProfile = {
  name:'Aarav Sharma', email:'aarav@example.com', college:'Central Institute of Technology',
  qualification:'B.Tech', level:'Undergraduate', year:'3rd Year', branch:'Computer Science',
  interests:['Backend Development','Generative AI'],
  goals:['Internship','Placement'],
  skills:[
    {name:'Python',level:'Intermediate'},{name:'MySQL',level:'Intermediate'},
    {name:'HTML',level:'Intermediate'},{name:'CSS',level:'Beginner'},
    {name:'JavaScript',level:'Beginner'},{name:'Django',level:'Beginner'},
    {name:'Git',level:'Beginner'}
  ]
};