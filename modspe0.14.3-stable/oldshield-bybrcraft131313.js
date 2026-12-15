// ========================================================
// Mod Name: Zero-Damage Sword Blocking (360 Degrees)
// Target: Minecraft PE 0.14.3 (ModPE Script)
// Author: BrCraft131313
// ========================================================

var isBlocking = false;

function isHoldingSword() {
    var item = Player.getCarriedItem();
    // 268: خشب | 272: حجر | 267: حديد | 283: ذهب | 276: دايموند
    return (item == 268 || item == 272 || item == 267 || item == 283 || item == 276);
}

function modTick() {
    var player = getPlayerEnt();
    if (!player) return;

    isBlocking = Entity.isSneaking(player) && isHoldingSword();
}

function entityHurtHook(attacker, victim, halfHearts) {
    if (!Player.isPlayer(victim) || !isBlocking || halfHearts <= 0) return;

    var attackerType = attacker ? Entity.getEntityTypeId(attacker) : -1;
    
    // استبعاد العناصر المرمية أو كرات الخبرة
    if (attackerType == 64 || attackerType == 69) return;

    // صد الهجمات من أي اتجاه (360 درجة) بدون نقص أي قلب
    if (attacker && attacker != -1) {
        preventDefault();

        // تقليل الـ Knockback للنصف عند الصد
        Entity.setVelX(victim, Entity.getVelX(victim) * 0.5);
        Entity.setVelZ(victim, Entity.getVelZ(victim) * 0.5);
    }
}

function attackHook(attacker, victim) {
    if (Player.isPlayer(attacker) && isBlocking) {
        isBlocking = false;
    }
}
