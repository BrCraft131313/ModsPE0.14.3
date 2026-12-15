/* ==========================================================================
   المود: البيكون الزجاجي المخصص مع وصفة التصنيع
   ========================================================================== */

var BEACON_ID = 210;
var GLASS_ID = 20;

// 1. تعريف البلوك وشكله الخارجي بنسيج الزجاج
Block.defineBlock(BEACON_ID, "Glass Beacon", [["glass", 0]], 20, false, 0);
Block.setDestroyTime(BEACON_ID, 1.0);

// 2. إضافة البلوك لقائمة الإبداعي (Creative Inventory)
Player.addItemCreativeInv(BEACON_ID, 1, 0);

// 3. إضافة وصفة التصنيع باستخدام الصيغة الرقمية الصحيحة [itemid, count, damage]
Item.addCraftRecipe(BEACON_ID, 1, 0, [GLASS_ID, 9, 0]);

// 4. دالة للتحقق من أن قاعدة 3x3 تحت البيكون مكونة من نفس نوع البلوك
function checkPyramidBase(x, y, z, blockId) {
    for (var ix = x - 1; ix <= x + 1; ix++) {
        for (var iz = z - 1; iz <= z + 1; iz++) {
            if (Level.getTile(ix, y - 1, iz) != blockId) {
                return false;
            }
        }
    }
    return true;
}

// 5. دالة إعطاء التأثيرات للاعب
function giveBeaconEffects(player, amplifier, durationTicks) {
    var effects = [1, 3, 5, 8, 10, 11];
    for (var i = 0; i < effects.length; i++) {
        Entity.addEffect(player, effects[i], durationTicks, amplifier, false, true);
    }
}

// 6. دالة التكرار لفحص وجود البيكون بالقرب من اللاعب
function modTick() {
    if (Level.getTime() % 20 != 0) return;

    var player = getPlayerEnt();
    var px = Math.floor(Entity.getX(player));
    var py = Math.floor(Entity.getY(player));
    var pz = Math.floor(Entity.getZ(player));

    var radius = 16;
    var activeTier = 0;

    for (var bx = px - radius; bx <= px + radius; bx++) {
        for (var by = py - 8; by <= py + 8; by++) {
            for (var bz = pz - radius; bz <= pz + radius; bz++) {
                if (Level.getTile(bx, by, bz) == BEACON_ID) {

                    if (checkPyramidBase(bx, by, bz, 57)) {
                        if (activeTier < 3) activeTier = 3;
                    } else if (checkPyramidBase(bx, by, bz, 41)) {
                        if (activeTier < 2) activeTier = 2;
                    } else if (checkPyramidBase(bx, by, bz, 42)) {
                        if (activeTier < 1) activeTier = 1;
                    }
                }
            }
        }
    }

    if (activeTier == 1) {
        giveBeaconEffects(player, 0, 200);
    } else if (activeTier == 2) {
        giveBeaconEffects(player, 1, 300);
    } else if (activeTier == 3) {
        giveBeaconEffects(player, 2, 400);
    }
}

// 7. إشعار عند وضع البلوك
function useItem(x, y, z, itemid, blockid, side, itemdamage, blockdamage) {
    if (itemid == BEACON_ID) {
        clientMessage("Glass Beacon activated!");
    }
}
