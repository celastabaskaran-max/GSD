// main.js

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    backgroundColor: '#1d1d1d',
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 600 }, debug: true }
    },
    scene: { preload, create, update }
};

const game = new Phaser.Game(config);

let player;
let cursors;
let gravityFlipped = false;
let platforms;
let spikes;
let coins;

function preload() {
    // Player and tiles
    this.load.image('player', 'assets/sprites/player.png');
    this.load.image('floor', 'assets/tiles/floor.png');
    this.load.image('wall', 'assets/tiles/wall.png');

    // Obstacles & collectibles
    this.load.image('spike', 'assets/tiles/spike.png');
    this.load.image('coin', 'assets/sprites/coin.png');
}

function create() {

    console.log("Game Loaded");

    // World bounds
    this.physics.world.setBounds(0, 0, 800, 600);
    this.cameras.main.setBounds(0, 0, 800, 600);

    // Debug text to confirm game loads
    this.add.text(300, 50, "Game Running", { 
        fontSize: "32px", 
        fill: "#ffffff" 
    }).setScrollFactor(0);

    // Platforms
    platforms = this.physics.add.staticGroup();

    platforms.create(400, 580, 'floor');
    platforms.create(50, 300, 'wall');
    platforms.create(750, 300, 'wall');

    // Player
    player = this.physics.add.sprite(100, 450, 'player');
    player.setCollideWorldBounds(true);

    // Player collision with platforms
    this.physics.add.collider(player, platforms);

    // Spikes
    spikes = this.physics.add.staticGroup();
    spikes.create(400, 560, 'spike');

    // Spike collision (reset player)
    this.physics.add.collider(player, spikes, () => {
        player.setPosition(100, 450);
        gravityFlipped = false;
        player.body.gravity.y = 600;
        player.setFlipY(false);
    });

    // Coins
    coins = this.physics.add.group({
        key: 'coin',
        repeat: 2,
        setXY: { x: 250, y: 0, stepX: 200 }
    });

    this.physics.add.collider(coins, platforms);

    // Coin collection
    this.physics.add.overlap(player, coins, (player, coin) => {
        coin.destroy();
    });

    // Camera follow player
    this.cameras.main.startFollow(player);

    // Keyboard controls
    cursors = this.input.keyboard.createCursorKeys();

    // Gravity flip key
    this.input.keyboard.on('keydown-R', () => {

        gravityFlipped = !gravityFlipped;

        if (gravityFlipped) {
            player.body.gravity.y = -600;
            player.setFlipY(true);
        } 
        else {
            player.body.gravity.y = 600;
            player.setFlipY(false);
        }

    });

}

function update() {

    // automatic forward movement
    player.setVelocityX(150);

    // optional manual control
    if (cursors.left.isDown) player.setVelocityX(-200);
    if (cursors.right.isDown) player.setVelocityX(200);

    // Jump depending on gravity
    if (!gravityFlipped && cursors.up.isDown && player.body.touching.down) {
        player.setVelocityY(-300);
    }

    if (gravityFlipped && cursors.down.isDown && player.body.touching.up) {
        player.setVelocityY(300);
    }
}