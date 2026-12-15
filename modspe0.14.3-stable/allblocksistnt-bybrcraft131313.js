// متغير لحفظ حالة تفعيل/إلغاء وضع TNT
var isAllTntActive = false;

// استقبال الأوامر البرمجية
function procCmd(cmd) {
    var args = cmd.split(" ");
    
    // عند كتابة /at
    if (args[0] === "at") {
        isAllTntActive = !isAllTntActive;
        
        if (isAllTntActive) {
            clientMessage("§a[AllTNT] Mode ENABLED! Every block is now TNT.");
        } else {
            clientMessage("§c[AllTNT] Mode DISABLED.");
        }
    }
}

// عند التفاعل أو الضغط على أي بلوكة
function useItem(x, y, z, itemId, blockId, side, blockDamage) {
    // يتفعل فقط إذا كان وضع AllTNT مفعلاً والبلوكة ليست هواء
    if (isAllTntActive && blockId != 0) {
        // 1. مسح البلوكة الأصلية
        setTile(x, y, z, 0);
        
        // 2. إرسبان TNT مشتعل (ID: 65)
        Level.spawnMob(x + 0.5, y + 0.5, z + 0.5, 65);
        
        clientMessage("§c[Boom!] Block turned into Primed TNT!");
    }
}

// عند كسر البلوكة بيدك
function destroyBlock(x, y, z, side) {
    if (isAllTntActive) {
        // تفجير مباشر بمكان البلوكة
        explode(x + 0.5, y + 0.5, z + 0.5, 3.0);
    }
}
