// Realistic Block Elevator Mod for MCPE 0.14.3
// جميع التعليقات باللغة العربية والرسائل بالإنجليزية

var LEVER_ID = 69;
var isMoving = false;
var elevatorState = null;

function useItem(x, y, z, itemId, blockId, side) {
    if (blockId == LEVER_ID && !isMoving) {

        // 1. البحث عن كافة أذرع التحكم على نفس العمود الرأسي
        var leversY = [];
        for (var checkY = 0; checkY < 128; checkY++) {
            if (Level.getTile(x, checkY, z) == LEVER_ID) {
                leversY.push(checkY);
            }
        }

        if (leversY.length < 2) {
            clientMessage("[Elevator] Need at least 2 levers on the pillar!");
            return;
        }

        // 2. تحديد الطابق الحالي والهدف
        var currentPlatformY = y - 1;
        var targetPlatformY = (y == leversY[0]) ? (leversY[1] - 1) : (leversY[0] - 1);

        if (currentPlatformY == targetPlatformY) return;

        // 3. البحث الشامل في الجهات الأربعة (يمين، يسار، أمام، خلف)
        var platformX = x;
        var platformZ = z;
        var blockType = 5; // خشب افتراضي
        var found = false;

        var offsets = [[-1, 0], [1, 0], [0, -1], [0, 1]];

        // البحث أولاً في الطابق الحالي
        for (var i = 0; i < offsets.length; i++) {
            var cx = x + offsets[i][0];
            var cz = z + offsets[i][1];
            var tile = Level.getTile(cx, currentPlatformY, cz);
            var tileAbove = Level.getTile(cx, currentPlatformY + 1, cz);

            // تمييز بلكة المنصة: وجود بلكة مع وجود هواء فوقها (ليست عموداً متصلاً)
            if (tile != 0 && (tileAbove == 0 || tileAbove == LEVER_ID)) {
                platformX = cx;
                platformZ = cz;
                blockType = tile;
                found = true;
                break;
            }
        }

        // إذا كانت المنصة في الطابق الآخر (حالة استدعاء المصعد)، يتم البحث في الطابق الهدف
        if (!found) {
            for (var i = 0; i < offsets.length; i++) {
                var cx = x + offsets[i][0];
                var cz = z + offsets[i][1];
                var targetTile = Level.getTile(cx, targetPlatformY, cz);
                if (targetTile != 0) {
                    platformX = cx;
                    platformZ = cz;
                    blockType = targetTile;
                    found = true;
                    break;
                }
            }
        }

        // في حال عدم العثور على بلكة يتم اعتماد الاتجاه الافتراضي
        if (!found) {
            platformX = x - 1;
            platformZ = z;
        }

        // 4. تجهيز بيانات الحركة التدريجية
        var direction = (targetPlatformY > currentPlatformY) ? 1 : -1;

        elevatorState = {
            leverX: x,
            leverZ: z,
            platformX: platformX,
            platformZ: platformZ,
            currentY: currentPlatformY,
            targetY: targetPlatformY,
            direction: direction,
            blockType: blockType,
            tickDelay: 0
        };

        isMoving = true;
        clientMessage("[Elevator] Moving...");
        preventDefault();
    }
}

function modTick() {
    if (!isMoving || elevatorState == null) return;

    // التحكم في سرعة الحركة (كل 3 تاكات خطوة واحدة)
    elevatorState.tickDelay++;
    if (elevatorState.tickDelay < 3) return;
    elevatorState.tickDelay = 0;

    var px = elevatorState.platformX;
    var pz = elevatorState.platformZ;
    var currentY = elevatorState.currentY;
    var direction = elevatorState.direction;
    var blockType = elevatorState.blockType;
    var player = Player.getEntity();

    if (direction == 1) {
        // حالة الصعود: بناء بلكة جديدة ونقل اللاعب فوقها
        var nextY = currentY + 1;
        Level.setTile(px, nextY, pz, blockType, 0);
        elevatorState.currentY = nextY;

        Entity.setPosition(player, px + 0.5, nextY + 1, pz + 0.5);
        Entity.setVelY(player, 0);

    } else if (direction == -1) {
        // حالة الهبوط: مسح البلكة الحالية ونقل اللاعب للبلكة السفلى
        Level.setTile(px, currentY, pz, 0, 0);
        var nextY = currentY - 1;
        elevatorState.currentY = nextY;

        Entity.setPosition(player, px + 0.5, nextY + 1, pz + 0.5);
        Entity.setVelY(player, 0);
    }

    // عند الوصول إلى الطابق المستهدف
    if (elevatorState.currentY == elevatorState.targetY) {
        isMoving = false;
        elevatorState = null;
        clientMessage("[Elevator] Arrived!");
    }
}
