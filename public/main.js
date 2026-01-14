const socket = io();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 5, 10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// Lighting
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 10, 5);
light.castShadow = true;
scene.add(light);

scene.add(new THREE.AmbientLight(0x404040));

// Ground
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshStandardMaterial({ color: 0x228B22 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Players
const players = {};
let myId;
let myPlayer;

function createPlayer(color = 0x0000ff) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(1, 2, 1),
        new THREE.MeshStandardMaterial({ color })
    );
    mesh.castShadow = true;
    scene.add(mesh);
    return mesh;
}

socket.on("currentPlayers", data => {
    for (let id in data) {
        const p = createPlayer(id === socket.id ? 0xff0000 : 0x0000ff);
        p.position.set(data[id].x, 1, data[id].z);
        players[id] = p;
        if (id === socket.id) {
            myId = id;
            myPlayer = p;
        }
    }
});

socket.on("newPlayer", data => {
    const p = createPlayer();
    p.position.set(data.player.x, 1, data.player.z);
    players[data.id] = p;
});

socket.on("playerMoved", data => {
    if (players[data.id]) {
        players[data.id].position.set(data.player.x, 1, data.player.z);
    }
});

socket.on("playerDisconnected", id => {
    if (players[id]) {
        scene.remove(players[id]);
        delete players[id];
    }
});

// Controls
const keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

function animate() {
    requestAnimationFrame(animate);

    if (myPlayer) {
        if (keys["w"]) myPlayer.position.z -= 0.1;
        if (keys["s"]) myPlayer.position.z += 0.1;
        if (keys["a"]) myPlayer.position.x -= 0.1;
        if (keys["d"]) myPlayer.position.x += 0.1;

        socket.emit("move", {
            x: myPlayer.position.x,
            z: myPlayer.position.z
        });

        camera.position.x = myPlayer.position.x;
        camera.position.z = myPlayer.position.z + 10;
        camera.lookAt(myPlayer.position);
    }

    renderer.render(scene, camera);
}

animate();
