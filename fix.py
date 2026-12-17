import re
path = r'E:\OC\aero-lab\src\pages\HomePage.tsx'
text = open(path, encoding='utf-8', errors='replace').read()
text = re.sub(r'<text x="200" y="22"[^>]*>T = .*?</text>', '<text x="200" y="22" fill="#a7e8cc" fontSize="11" fontFamily="DM Sans, sans-serif">T = m_dot (Ve - V0)</text>', text)
text = re.sub(r'<text x="-200" y="22"[^>]*>D = .*?</text>', '<text x="-200" y="22" fill="#f0b3bc" fontSize="11" fontFamily="DM Sans, sans-serif" textAnchor="end">D = 1/2 rho V^2 S Cd</text>', text)
text = re.sub(r"formula: 'L = .*?', desc: 'Upward", "formula: 'L = 1/2 rho V^2 S Cl', desc: 'Upward", text)
text = re.sub(r"formula: 'D = .*?', desc: 'Resistance", "formula: 'D = 1/2 rho V^2 S Cd', desc: 'Resistance", text)
text = re.sub(r"formula: 'T = .*?', desc: 'Forward", "formula: 'T = m_dot (Ve - V0)', desc: 'Forward", text)
text = re.sub(r"formula: 'W = .*?', desc: 'Downward", "formula: 'W = m * g', desc: 'Downward", text)
open(path,'w',encoding='utf-8').write(text)
print('ok')
