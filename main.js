const SECRET = "catlover2025"; // Change this to your secret

function login() {
  const pw = document.getElementById('password').value;
  if (pw === SECRET) {
    document.getElementById('auth').style.display = 'none';
    document.getElementById('main').style.display = 'block';
    loadCats();
    initMap();
  } else {
    document.getElementById('authError').style.display = 'block';
  }
}

// Extract EXIF location and date
document.getElementById('catPic').addEventListener('change', function(evt){
  const file = evt.target.files[0];
  if (!file) return;
  EXIF.getData(file, function() {
    let lat = EXIF.getTag(this, "GPSLatitude");
    let latRef = EXIF.getTag(this, "GPSLatitudeRef");
    let lng = EXIF.getTag(this, "GPSLongitude");
    let lngRef = EXIF.getTag(this, "GPSLongitudeRef");
    let date = EXIF.getTag(this, "DateTimeOriginal");
    let info = '';
    if (lat && lng) {
      let latitude = lat[0] + lat[1]/60 + lat[2]/3600;
      let longitude = lng[0] + lng[1]/60 + lng[2]/3600;
      if(latRef === "S") latitude = -latitude;
      if(lngRef === "W") longitude = -longitude;
      info += `Location from photo: ${latitude},${longitude}<br>`;
      document.getElementById('catLocation').value = `${latitude},${longitude}`;
    }
    if (date) {
      info += `Date from photo: ${date}<br>`;
      // Convert "YYYY:MM:DD HH:MM:SS" to "YYYY-MM-DDTHH:MM"
      let d = date.replace(/:/g, '-').replace(' ', 'T').slice(0,16);
      document.getElementById('catDate').value = d;
    }
    document.getElementById('exifInfo').innerHTML = info;
  });
});

document.getElementById('catForm').addEventListener('submit', function(evt){
  evt.preventDefault();
  let name = document.getElementById('catName').value;
  let location = document.getElementById('catLocation').value;
  let date = document.getElementById('catDate').value;
  let file = document.getElementById('catPic').files[0];
  let reader = new FileReader();
  reader.onload = function(e){
    let img = e.target.result;
    let cats = JSON.parse(localStorage.getItem('cats') || '[]');
    cats.push({name, location, date, img});
    localStorage.setItem('cats', JSON.stringify(cats));
    loadCats();
    updateMap();
    document.getElementById('catForm').reset();
    document.getElementById('exifInfo').innerHTML = '';
  };
  reader.readAsDataURL(file);
});

function loadCats() {
  let cats = JSON.parse(localStorage.getItem('cats') || '[]');
  cats.sort((a,b)=> new Date(a.date) - new Date(b.date));
  let html = cats.map(cat => `
    <div class="cat">
      <img src="${cat.img}" alt="${cat.name}" width="100"/>
      <div>
        <b>${cat.name}</b><br>
        Met on: ${cat.date}<br>
        Location: ${cat.location}
      </div>
    </div>
  `).join('');
  document.getElementById('catsList').innerHTML = html;
}

let map;
function initMap() {
  map = L.map('map').setView([0,0], 2);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19
  }).addTo(map);
  updateMap();
}

function updateMap() {
  if (!map) return;
  map.eachLayer((layer) => {
    if (layer instanceof L.Marker || layer instanceof L.Circle) map.removeLayer(layer);
  });
  let cats = JSON.parse(localStorage.getItem('cats') || '[]');
  cats.forEach(cat => {
    let loc = cat.location.split(',');
    if(loc.length===2 && !isNaN(parseFloat(loc[0]))){
      let marker = L.circleMarker([parseFloat(loc[0]), parseFloat(loc[1])], {radius:10})
        .addTo(map)
        .bindPopup(`<b>${cat.name}</b><br>${cat.date}`);
    }
  });
}