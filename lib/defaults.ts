export const themes: Record<string, any> = {
  'Royal Blue': { primary: '#3978E8', secondary: '#DCEBFF', accent: '#FFB86B', bg: '#FFFFFF', text: '#26354A' },
  'Ocean Teal': { primary: '#0F9AA8', secondary: '#D8F3F5', accent: '#FFB86B', bg: '#FFFFFF', text: '#1F3A44' },
  'Soft Violet': { primary: '#6D5BD0', secondary: '#E8E4FA', accent: '#FFB86B', bg: '#FFFFFF', text: '#2B2A4C' },
  'Fresh Green': { primary: '#2E9E6B', secondary: '#DDF5E8', accent: '#FFB86B', bg: '#FFFFFF', text: '#23403A' },
  'Warm Sunset': { primary: '#E8743B', secondary: '#FFE6D6', accent: '#3978E8', bg: '#FFFDFB', text: '#3B2A22' },
};

export const defaultContent: any = {
  profile: {
    name: 'Vikas Sanjay Lokhande',
    title: 'Python Developer | Data Analyst | MCA Student',
    intro: 'I am an MCA student passionate about Python development, data analytics, and technology. I enjoy solving real-world problems using programming, data analysis, and visualization.',
    about: 'I am pursuing a Master of Computer Applications (MCA) and enjoy turning raw data into clear answers. My main interests are Python development and data analytics: cleaning data, writing SQL, and building dashboards that show product, customer, and regional trends. I like breaking real-world problems into small steps, and I keep learning machine learning and deep learning to grow as a developer.',
    email: 'vikaslokhande901@gmail.com',
    phone: '9834449469',
    location: '',
    github: 'https://github.com/VickyLokhande',
    linkedin: 'https://www.linkedin.com/in/vikas-lokhande-07576a338/',
    photo: '/profile.jpg',
    resume: '/resume.pdf',
  },
  theme: { ...themes['Royal Blue'], font: 'sans', size: 'medium', button: 'rounded', radius: '16', shadow: 'soft', spacing: 'normal' },
  sections: [
    { id: 'about', type: 'about', label: 'About', heading: 'About Me', description: '', visible: true },
    { id: 'skills', type: 'skills', label: 'Skills', heading: 'Skills', description: 'Tools and languages I work with.', visible: true },
    { id: 'projects', type: 'projects', label: 'Projects', heading: 'Projects', description: 'Data analysis work built with Python, SQL, Excel, and Power BI.', visible: true },
    { id: 'education', type: 'education', label: 'Education', heading: 'Education', description: '', visible: true },
    { id: 'experience', type: 'experience', label: 'Experience', heading: 'Experience', description: '', visible: true },
    { id: 'contact', type: 'contact', label: 'Contact', heading: 'Contact', description: 'Send me a message and I will reply by email.', visible: true },
  ],
  projects: [
    { id: 'p1', title: 'Sales Data Analysis & Dashboard Creation', description: 'Performed end-to-end sales data analysis using SQL, Python, Excel, and Power BI to identify product performance, customer behavior, and regional trends. Fixed messy raw data and slow queries by cleaning data with Python and speeding up reporting with SQL.', tech: ['Python', 'SQL', 'Excel', 'Power BI'], github: '', live: '', image: '' },
    { id: 'p2', title: 'Blinkit Sales Analysis', description: 'Analyzed Blinkit sales data to identify product trends, customer behavior, and regional performance. Handled messy quick-commerce data and high order volumes by automating data cleaning with Python and tracking delivery performance in Power BI.', tech: ['Python', 'SQL', 'Excel', 'Power BI'], github: '', live: '', image: '' },
  ],
  skills: [
    ...['Python', 'C', 'C++', 'Java', 'Advanced Java'].map((n, i) => ({ id: 'a' + i, category: 'Programming', name: n })),
    ...['SQL', 'Excel', 'Power BI', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Scikit-learn'].map((n, i) => ({ id: 'b' + i, category: 'Data Analytics', name: n })),
    ...['Machine Learning', 'Deep Learning', 'Data Preprocessing', 'Data Handling'].map((n, i) => ({ id: 'c' + i, category: 'Other Skills', name: n })),
  ],
  education: [
    { id: 'e1', title: 'Master of Computer Applications (MCA)', place: "KJEI's Trinity Academy of Engineering, Pune", period: 'Pursuing, expected graduation 2027', details: '' },
  ],
  experience: [
    { id: 'x1', kind: 'Internship', title: 'Data Analysis Intern', place: 'GTT Data Solutions Ltd. (Robowaves)', period: '', details: 'Data Analysis at Robowaves.' },
  ],
};
