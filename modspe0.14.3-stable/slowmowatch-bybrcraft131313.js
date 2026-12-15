/* ==========================================================================
   المود 6: ساعة الحركة البطيئة (Matrix Slow-Mo Watch)
   معيار MECANE: الرسائل بالإنجليزية، التعليقات بالعربية، بدون إيموجيات
   ========================================================================== */

ModPE.setItem(513, "clock_item", 0, "Slow-Mo Watch", 1);
var slowMoTicks = 0;

function useItem(x, y, z, itemId, blockId, side, itemData, blockData) {
    if (itemId == 513) {
        if (slowMoTicks == 0) {
            slowMoTicks = 200;
            clientMessage("[Slow-Mo] Time slowed down by 80% for 10 seconds!");
        }
    }
}

function modTick() {
    if (slowMoTicks > 0) {
        slowMoTicks--;
        var player = Player.getEntity();
        var entities = Entity.getAll();
        for (var i = 0; i < entities.length; i++) {
            var ent = entities[i];
            if (ent != player) {
                Entity.setVelX(ent, Entity.getVelX(ent) * 0.2);
                Entity.setVelY(ent, Entity.getVelY(ent) * 0.2);
                Entity.setVelZ(ent, Entity.getVelZ(ent) * 0.2);
            }
        }
        if (slowMoTicks == 0) {
            clientMessage("[Slow-Mo] Time restored to normal.");
        }
    }
}
