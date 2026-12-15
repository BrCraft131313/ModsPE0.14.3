// حالة تفعيل المود
var keepInventoryEnabled = true;

// مصفوفات متغيرة لحفظ الأغراض والدروع
var savedInventory = [];
var savedArmor = [];
var needsRestoring = false;

// 1. أمر تفعيل/إلغاء المود
function procCmd(command) {
    if (!command || typeof command !== "string") return;
    var cmd = command.toLowerCase().split(" ");
    
    if (cmd[0] == "keepinventory" || cmd[0] == "ki") {
        keepInventoryEnabled = !keepInventoryEnabled;
        if (keepInventoryEnabled) {
            clientMessage("§a[KeepInventory] Mod is ENABLED!");
        } else {
            clientMessage("§c[KeepInventory] Mod is DISABLED!");
        }
    }
}

// 2. الحفظ التلقائي فقط لحظة الموت الحقيقية
function deathHook(attacker, victim) {
    if (!keepInventoryEnabled) return;

    if (victim == Player.getEntity()) {
        savedInventory = [];
        savedArmor = [];
        
        // أ) حفظ الشنطة (36 خانة)
        for (var i = 0; i < 36; i++) {
            var id = Player.getInventorySlot(i);
            var count = Player.getInventorySlotCount(i);
            var data = Player.getInventorySlotData(i);
            
            if (id > 0 && count > 0) {
                savedInventory.push({id: id, count: count, data: data});
            }
        }
        
        // ب) حفظ الدروع (4 خانات)
        for (var a = 0; a < 4; a++) {
            var armorId = Player.getArmorSlot(a);
            var armorDamage = Player.getArmorSlotDamage(a);
            
            if (armorId > 0) {
                savedArmor.push({slot: a, id: armorId, damage: armorDamage});
            }
        }
        
        needsRestoring = true;
        clientMessage("§a[KeepInventory] Your items and armor have been saved!");
    }
}

// 3. إعادة الأغراض فور الرسبنة والعودة للحياة
function modTick() {
    if (needsRestoring) {
        if (Entity.getHealth(Player.getEntity()) > 0) {
            // أ) استرجاع عناصر الشنطة
            for (var i = 0; i < savedInventory.length; i++) {
                var item = savedInventory[i];
                addItemInventory(item.id, item.count, item.data);
            }
            
            // ب) استرجاع الدروع
            for (var a = 0; a < savedArmor.length; a++) {
                var armor = savedArmor[a];
                Player.setArmorSlot(armor.slot, armor.id, armor.damage);
            }
            
            // تنظيف البيانات
            savedInventory = [];
            savedArmor = [];
            needsRestoring = false;
            
            clientMessage("§e[KeepInventory] All your items and armor were restored!");
        }
    }
}

// 4. عند دخول العالم
function newLevel() {
    needsRestoring = false;
    savedInventory = [];
    savedArmor = [];
    clientMessage("§bKeepInventory Mod Active!");
}
