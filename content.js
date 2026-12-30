/*
  PRICES AND SPECIALTIES. Edit here; the design updates itself.
  prices: US dollars, [lowest, highest], digits only. If you change a figure, update the sources on prices.html too.
  "group" links a price to its filter button: joint, heart, spine or dental.
  Keep every quote, bracket and comma. No comma after the last line of a list.
*/
var CONTENT = {
  "prices": [
    {"group": "joint", "name": "Knee Replacement", "unit": "One side", "us": [30000, 50000], "india": [4500, 8500]},
    {"group": "joint", "name": "Hip Replacement", "unit": "One side", "us": [35000, 50000], "india": [5000, 9500]},
    {"group": "heart", "name": "Cardiac Bypass", "unit": "Open surgery", "us": [70000, 150000], "india": [6000, 12000]},
    {"group": "spine", "name": "Spinal Fusion", "unit": "Depends on levels", "us": [50000, 90000], "india": [8000, 15000]},
    {"group": "dental", "name": "Dental Implants", "unit": "Per tooth", "us": [3000, 7000], "india": [700, 1500]}
  ],

  "specialties": [
    {"name": "Orthopedics", "icon": "bone", "items": "Knee replacement, hip replacement, shoulder and ligament surgery"},
    {"name": "Cardiology", "icon": "heart-pulse", "items": "Bypass surgery, valve repair or replacement, planned angioplasty"},
    {"name": "Spine", "icon": "align-vertical-justify-center", "items": "Spinal fusion, disc surgery, decompression"},
    {"name": "Dental", "ask": "dental care", "icon": "smile", "items": "Implants, crowns and bridges, full-mouth restoration"},
    {"name": "Bariatric", "ask": "bariatric surgery", "icon": "scale", "items": "Gastric sleeve and gastric bypass for patients who meet the hospital’s criteria"},
    {"name": "General Surgery", "icon": "stethoscope", "items": "Hernia repair, gallbladder removal, other planned abdominal surgery"}
  ]
};
