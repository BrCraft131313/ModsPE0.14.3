// ==========================================
// مود Bed Wars / Hardcore Respawn - 0.14.3
// ==========================================

var linkedBedX = null;
var linkedBedY = null;
var linkedBedZ = null;
var isBedLinked = false;

// فحص البلوكة هل هي سرير (ID: 26)
function isBedBlock(id) {
    return id == 26;
}

// أمر ربط أقرب سرير باللاعب
function procCmd(command) {
    var args = command.split(" ");
    
    if (args[0].toLowerCase() == "bw") {
        var px = Math.floor(Player.getX());
        var py = Math.floor(Player.getY());
        var pz = Math.floor(Player.getZ());
        
        var found = false;
        var radius = 10; // نطاق البحث عن السرير (10 بلوكات)

        // البحث في المحيط عن أقرب سرير
        for (var x = px - radius; x <= px + radius; x++) {
            for (var y = py - 5; y <= py + 5; y++) {
                for (var z = pz - radius; z <= pz + radius; z++) {
                    if (isBedBlock(Level.getTile(x, y, z))) {
                        linkedBedX = x;
                        linkedBedY = y;
                        linkedBedZ = z;
                        isBedLinked = true;
                        found = true;
                        break;
                    }
                }
                if (found) break;
            }
            if (found) break;
        }

        if (found) {
            clientMessage("§a[BedWars] Successfully linked to bed at: X: " + linkedBedX + " Y: " + linkedBedY + " Z: " + linkedBedZ);
        } else {
            clientMessage("§c[BedWars] No bed found nearby! Stand near a bed and run the command again.");
        }
    }
}

// عند موت اللاعب
function deathHook(attacker, entity) {
    if (entity == Player.getEntity()) {
        
        // 1. إذا لم يقم بربط سرير من الأصل أو تم كسر السرير
        if (!isBedLinked || !isBedBlock(Level.getTile(linkedBedX, linkedBedY, linkedBedZ))) {
            clientMessage("§c[BedWars] Bed missing or destroyed! Exiting game...");
            
            // إغلاق اللعبة فوراً دون العودة للقائمة
            java.lang.System.exit(0);
        } 
        // 2. إذا كان السرير لازال موجوداً
        else {
            clientMessage("§e[BedWars] Respawning at your linked bed...");
            
            // إلغاء الرسبنة الافتراضية
            preventDefault();
            
            // نقل اللاعب فوق السرير المربوط وإعادة صحته كاملة
            Entity.setHealth(Player.getEntity(), 20);
            Entity.setPosition(Player.getEntity(), linkedBedX + 0.5, linkedBedY + 1.5, linkedBedZ + 0.5);
        }
    }
}