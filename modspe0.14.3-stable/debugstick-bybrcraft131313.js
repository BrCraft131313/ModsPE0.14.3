/* ==========================================================================
   المود: عصا التصحيح (Debug Stick for MCPE 0.14.3)
   العنصر: Debug Stick (ID 520)
   ========================================================================== */

// 1. تعريف عصا التصحيح كعنصر مستقل بمعرف 520
var DEBUG_STICK_ID = 520;
ModPE.setItem(DEBUG_STICK_ID, "stick", 0, "Debug Stick", 1);
Item.setCategory(DEBUG_STICK_ID, ItemCategory.TOOL);
Item.setHandEquipped(DEBUG_STICK_ID, true); // إمساك العصا كأداة/سيف
Player.addItemCreativeInv(DEBUG_STICK_ID, 1, 0);

// متغير حفظ الخصيصة المحددة حالياً
var selectedPropertyIndex = 0;

// قوائم معرفات البلوكات حسب التصنيف
var STAIRS_BLOCKS = [53, 67, 108, 109, 114, 128, 134, 135, 136, 156, 163, 180];
var LOG_BLOCKS = [17, 162, 155];
var SLAB_BLOCKS = [44, 126];
var DIRECTIONAL_BLOCKS = [29, 33, 23, 158, 61, 62];

// دالة فحص وجود العنصر داخل القائمة
function contains(arr, val) {
    for (var i = 0; i < arr.length; i++) {
        if (arr[i] == val) return true;
    }
    return false;
}

// جلب قائمة الخصائص المتاحة للبلوك
function getAvailableProperties(blockId) {
    if (contains(STAIRS_BLOCKS, blockId)) {
        return ["facing", "half"];
    } else if (contains(LOG_BLOCKS, blockId)) {
        return ["axis", "variant"];
    } else if (contains(SLAB_BLOCKS, blockId)) {
        return ["half", "type"];
    } else if (contains(DIRECTIONAL_BLOCKS, blockId)) {
        return ["facing"];
    }
    return ["data_value"];
}

// إلغاء تدمير البلوك نهائياً عند النقر في الكرياتف
function destroyBlock(x, y, z, side) {
    if (Player.getCarriedItem() == DEBUG_STICK_ID) {
        preventDefault();
    }
}

// التفاعل عند الضرب/الضغط اليسار (اختيار الخصيصة - Cycle Property)
function startDestroyBlock(x, y, z, side) {
    if (Player.getCarriedItem() == DEBUG_STICK_ID) {
        preventDefault();

        var blockId = Level.getTile(x, y, z);
        var props = getAvailableProperties(blockId);

        selectedPropertyIndex = (selectedPropertyIndex + 1) % props.length;
        var currentProp = props[selectedPropertyIndex];

        clientMessage("§7Selected property: §a\"" + currentProp + "\"");
    }
}

// التفاعل عند الضغط المباشر (تعديل القيمة - Cycle Value)
function useItem(x, y, z, itemId, blockId, side, itemDamage, blockDamage) {
    if (itemId == DEBUG_STICK_ID) {
        preventDefault();

        var currentData = Level.getData(x, y, z);
        var props = getAvailableProperties(blockId);

        if (selectedPropertyIndex >= props.length) {
            selectedPropertyIndex = 0;
        }

        var propName = props[selectedPropertyIndex];
        var newData = currentData;
        var valueText = "";

        // 1. معالجة السلالم (Stairs)
        if (contains(STAIRS_BLOCKS, blockId)) {
            if (propName == "facing") {
                var dir = (currentData & 3);
                dir = (dir + 1) % 4;
                newData = (currentData & ~3) | dir;
                var dirs = ["east", "west", "south", "north"];
                valueText = dirs[dir];
            } else if (propName == "half") {
                var half = (currentData & 4) ^ 4;
                newData = (currentData & ~4) | half;
                valueText = (half == 4) ? "top" : "bottom";
            }
        }
        // 2. معالجة الخشب والأعمدة (Logs)
        else if (contains(LOG_BLOCKS, blockId)) {
            if (propName == "axis") {
                var axis = ((currentData & 12) + 4) % 16;
                newData = (currentData & ~12) | axis;
                var axes = ["y", "x", "z", "none"];
                valueText = axes[axis / 4];
            } else if (propName == "variant") {
                var variant = ((currentData & 3) + 1) % 4;
                newData = (currentData & ~3) | variant;
                valueText = "type_" + variant;
            }
        }
        // 3. معالجة السلابات (Slabs)
        else if (contains(SLAB_BLOCKS, blockId)) {
            if (propName == "half") {
                var slabHalf = (currentData & 8) ^ 8;
                newData = (currentData & ~8) | slabHalf;
                valueText = (slabHalf == 8) ? "top" : "bottom";
            } else if (propName == "type") {
                var type = ((currentData & 7) + 1) % 8;
                newData = (currentData & ~7) | type;
                valueText = "variant_" + type;
            }
        }
        // 4. معالجة البلوكات الموجهة (Directional)
        else if (contains(DIRECTIONAL_BLOCKS, blockId)) {
            var facing = (currentData + 1) % 6;
            newData = facing;
            var dirNames = ["down", "up", "north", "south", "west", "east"];
            valueText = dirNames[facing];
        }
        // 5. النمط العام للبلوكات الأخرى
        else {
            newData = (currentData + 1) % 16;
            valueText = newData.toString();
        }

        // إسناد البيانات الجديدة للبلوك
        setTile(x, y, z, blockId, newData);

        clientMessage("§7\"" + propName + "\" set to §b" + valueText + " §7(Data: " + newData + ")");
    }
}
