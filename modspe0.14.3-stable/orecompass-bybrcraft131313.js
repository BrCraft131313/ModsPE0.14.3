/* ==========================================================================
   المود 3: بوصلة التنقيب (Ore Detector Compass)
   معيار MECANE: الرسائل بالإنجليزية، التعليقات بالعربية، بدون إيموجيات
   ========================================================================== */

ModPE.setItem(511, "compass_item", 0, "Ore Detector Compass", 1);

function useItem(x, y, z, itemId, blockId, side, itemData, blockData) {
    if (itemId == 511) {
        var px = Math.floor(Player.getX());
        var py = Math.floor(Player.getY());
        var pz = Math.floor(Player.getZ());
        var found = false;

        for (var radius = 1; radius <= 15; radius++) {
            for (var dx = -radius; dx <= radius; dx++) {
                for (var dy = -radius; dy <= radius; dy++) {
                    for (var dz = -radius; dz <= radius; dz++) {
                        var id = Level.getTile(px + dx, py + dy, pz + dz);
                        if (id == 56 || id == 14 || id == 15 || id == 129) {
                            var oreName = (id == 56 ? "Diamond" : (id == 14 ? "Gold" : (id == 129 ? "Emerald" : "Iron")));
                            clientMessage("[Detector] Found " + oreName + " Ore " + Math.abs(dy) + " blocks away!");
                            found = true;
                            break;
                        }
                    }
                    if (found) break;
                }
                if (found) break;
            }
            if (found) break;
        }

        if (!found) {
            clientMessage("[Detector] No rare ores detected within 15 blocks.");
        }
    }
}
