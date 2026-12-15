/* ==========================================================================
   المود 4: أحذية عكس الجاذبية (Gravity Boots)
   معيار MECANE: الرسائل بالإنجليزية، التعليقات بالعربية، بدون إيموجيات
   ========================================================================== */

ModPE.setItem(512, "iron_ingot", 0, "Gravity Boots", 1);
var gravityMode = false;

function useItem(x, y, z, itemId, blockId, side, itemData, blockData) {
    if (itemId == 512) {
        gravityMode = !gravityMode;
        clientMessage("[Gravity] Anti-Gravity Mode: " + (gravityMode ? "ENABLED" : "DISABLED"));
    }
}

function procCmd(cmd) {
    var args = cmd.split(" ");
    if (args[0] == "angv") {
        if (args[1] == "1") {
            gravityMode = true;
            clientMessage("[Gravity] Anti-Gravity Mode: ENABLED");
        } else if (args[1] == "0") {
            gravityMode = false;
            clientMessage("[Gravity] Anti-Gravity Mode: DISABLED");
        } else {
            clientMessage("[Gravity] Usage: /angv 1 or /angv 0");
        }
    }
}

function modTick() {
    if (gravityMode) {
        var player = Player.getEntity();
        Entity.setVelY(player, 0.15);
    }
}
