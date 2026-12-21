// سكربت محاكاة الإليترا لماينكرافت PE 0.14.3 (ModPE)

var ELYTRA_ID = 444;
var ELYTRA_TEXTURE = "feather"; // ضع اسم/ممر خامة الإليترا في حزمة الموارد
var gliding = false;
var elytraEquipped = false;
var fallDist = 0;
var lastY = 0;

function newLevel() {
    // تعريف عنصر الإليترا وتحديد فئته
    ModPE.setItem(ELYTRA_ID, ELYTRA_TEXTURE, 0, "Elytra", 1);
    Item.setCategory(ELYTRA_ID, ItemCategory.TOOL);
    Item.setMaxDamage(ELYTRA_ID, 432);

    var player = getPlayerEnt();
    lastY = Entity.getY(player);
    gliding = false;
    elytraEquipped = false;
    fallDist = 0;
}

function useItem(x, y, z, itemid, blockid, side, itemDamage, blockDamage) {
    if (itemid == ELYTRA_ID) {
        // تبديل حالة تجهيز الإليترا عند الضغط
        elytraEquipped = !elytraEquipped;
        if (elytraEquipped) {
            clientMessage(ChatColor.AQUA + "[Elytra] " + ChatColor.WHITE + "Equipped! Jump off a cliff to glide.");
        } else {
            gliding = false;
            clientMessage(ChatColor.GRAY + "[Elytra] " + ChatColor.WHITE + "Unequipped.");
        }
        preventDefault();
    }
}

function modTick() {
    var player = getPlayerEnt();
    if (!player) return;

    var px = Player.getX();
    var py = Player.getY();
    var pz = Player.getZ();

    // حساب مسافة السقوط التقريبية لتفادي ضرر الهبوط أثناء الطيران
    var dy = py - lastY;
    if (dy < 0) {
        fallDist += -dy;
    } else if (dy > 0.2) {
        fallDist = 0;
    }
    lastY = py;

    // التحقق مما إذا كان اللاعب في الهواء فوق كتلة هواء
    var belowId = Level.getTile(Math.floor(px), Math.floor(py - 2), Math.floor(pz));
    var inAir = (belowId == 0 && Entity.getVelY(player) < -0.15);

    if (elytraEquipped && inAir && !Player.isFlying()) {
        gliding = true;
    } else if (belowId != 0) {
        if (gliding) {
            ModPE.showTipMessage(ChatColor.GREEN + "Landed safely");
        }
        gliding = false;
        fallDist = 0;
    }

    if (gliding) {
        // تحويل زاوية النظر (Yaw / Pitch) إلى متجه انزلاق
        var yaw = Entity.getYaw(player);
        var pitch = Entity.getPitch(player);

        var radYaw = (yaw + 90) * Math.PI / 180;
        var radPitch = pitch * Math.PI / 180;

        var speed = 0.85;
        var vx = Math.cos(radYaw) * Math.cos(radPitch) * speed;
        var vz = Math.sin(radYaw) * Math.cos(radPitch) * speed;

        // نزول متحكم فيه؛ رفع خفيف إذا نظر اللاعب للأعلى
        var vy = -0.14 - (Math.sin(radPitch) * 0.22);
        if (vy > 0.25) vy = 0.25;
        if (vy < -0.45) vy = -0.45;

        setVelX(player, vx);
        setVelY(player, vy);
        setVelZ(player, vz);

        // أثر بصري خلف اللاعب أثناء الانزلاق
        Level.addParticle(ParticleType.cloud, px, py - 0.5, pz, 0, -0.02, 0, 2);
    }
}

function entityHurtHook(attacker, victim, halfhearts) {
    var player = getPlayerEnt();
    // إلغاء ضرر السقوط إذا كان اللاعب يرتدي الإليترا أو أنهى انزلاقاً
    if (victim == player && attacker == 0 && (gliding || fallDist > 3)) {
        fallDist = 0;
        preventDefault();
    }
}

function chatHook(str) {
    if (str == "/elytra") {
        // إعطاء الإليترا عبر الشات للاختبار السريع
        Player.addItemInventory(ELYTRA_ID, 1, 0);
        clientMessage(ChatColor.GREEN + "[Elytra] Added to inventory.");
        preventDefault();
    }
}
