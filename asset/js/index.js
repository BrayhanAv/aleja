var map = L.map('map').setView([4.887,-74.480], 1.50);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

let pins = [];
let id_const = 1;
let currentIndex = 1; // Pin actual

fetch('fotos_gps.json')
.then(r => r.json())
.then(fotos => {

    pins = fotos;

    // 1️⃣ Ordenar por fecha
    fotos.sort((a, b) => new Date(
        a.fecha.replace(/:/g, '-').replace(' ', 'T')
    ) - new Date(
        b.fecha.replace(/:/g, '-').replace(' ', 'T')
    ));

    const ruta = [];

    fotos.forEach((f, i) => {
        const latlng = [f.lat, f.lng];
        ruta.push(latlng);
        let marker
        if(!f.archivo.toLowerCase().endsWith('.mp4')){
            marker = L.marker(latlng)
            .addTo(map)
            .bindPopup(`
                <div class="popup-per">
                    <div class="img" style="background-image: url('./asset/img/fotos/${f.archivo}');"></div>
                    <p>${f.fecha}</p>
                </div>
            `);
        }else{
            marker = L.marker(latlng)
            .addTo(map)
            .bindPopup(`
                <div class="popup-per">
                    <div class="img">
                        <video controls>
                            <source src="./asset/img/fotos/${f.archivo}" type="video/mp4">
                            Tu navegador no soporta video.
                        </video>
                    </div>
                    <p>${f.fecha}</p>
                </div>
            `);
        }
        

        f.id = id_const;
        f.marker = marker;

        pins.push(f);
        id_const++;

        if (i === 0) {
            primerMarker = marker;
        }
    });

    // 3️⃣ Línea punteada
    L.polyline(ruta, {
        color: '#00ccff',
        weight: 3,
        dashArray: '6, 8'
    }).addTo(map);

    // 4️⃣ Ajustar vista
    map.fitBounds(ruta);

    if (primerMarker) {
        primerMarker.openPopup();
        map.setView(primerMarker.getLatLng(), 16);
    }
});

function goToPin(index) {
    if (index < 0 || index >= pins.length) return;

    const pin = pins[index];
    // console.log(pin);
    pin.marker.openPopup()
    map.flyTo(pin.marker.getLatLng(), 16);
}

document.getElementById('prev').addEventListener('click', () => {
    if (currentIndex > 0) currentIndex--;
    goToPin(currentIndex);
});

document.getElementById('next').addEventListener('click', () => {
    if (currentIndex < pins.length - 1) currentIndex++;
    goToPin(currentIndex);
});

const music = document.getElementById('background-music');
// music.volume = 0.1; // Volumen de 0 a 1 (0.1 = 10%)

//.openPopup()