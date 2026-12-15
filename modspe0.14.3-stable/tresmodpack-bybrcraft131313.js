/* ==========================================================================
   المودات المتقدمة - MCPE 0.14.3 (ModPE JavaScript)
   تتضمن المودات: (2, 3, 6)
   معيار MECANE: الرسائل بالإنجليزية، التعليقات بالعربية، بدون إيموجيات
   ========================================================================== */

// --------------------------------------------------------------------------
// 1. تعريف وتعديل العناصر والبلوكات
// --------------------------------------------------------------------------
ModPE.setItem(501, "nether_star", 0, "Pocket Cube", 1);
ModPE.setItem(502, "paper", 0, "Blueprint Copier", 1);
ModPE.setItem(503, "map_filled", 0, "Blueprint Paste", 1);
ModPE.setItem(505, "comparator", 0, "Time Stop Watch", 1);


// --------------------------------------------------------------------------
// 2. المتغيرات العامة للنظام
// --------------------------------------------------------------------------
// المود 2: نظام مكعب الجيب (Pocket Cube) الثلاثي المراحل
var pocketCubeState = 0; // 0: غير مفعل، 1: الغرفة مبنية، 2: الغرفة محفوظة ومحذوفة
var pocketOrigin = { x: 0, y: 0, z: 0 };
var pocketOriginalBlocks = [];
var pocketChestContents = [];

// المود 3: نظام البناء بالمخططات
var p1 = null, p2 = null;
var savedStructure = [];

// المود 6: ساعة تجميد الزمن
var timeStopTicks = 0;


// --------------------------------------------------------------------------
// 3. أحداث استخدام العناصر والتفاعل
// --------------------------------------------------------------------------
function useItem(x, y, z, itemId, blockId, side, itemData, blockData) {
    var player = Player.getEntity();

    // ==========================================
    // المود 2: مكعب الجيب / غرفة البيدروك والصندوق
    // ==========================================
    if (itemId == 501) {
        var px = Math.floor(Player.getX());
        var py = Math.floor(Player.getY());
        var pz = Math.floor(Player.getZ());

        if (pocketCubeState == 0) {
            pocketOrigin = { x: px, y: py, z: pz };
            pocketOriginalBlocks = [];

            for (var bx = -2; bx <= 2; bx++) {
                for (var by = -1; by <= 3; by++) {
                    for (var bz = -2; bz <= 2; bz++) {
                        var tx = px + bx, ty = py + by, tz = pz + bz;
                        pocketOriginalBlocks.push({
                            rx: bx, ry: by, rz: bz,
                            id: Level.getTile(tx, ty, tz),
                            data: Level.getData(tx, ty, tz)
                        });
                    }
                }
            }

            for (var bx = -2; bx <= 2; bx++) {
                for (var by = -1; by <= 3; by++) {
                    for (var bz = -2; bz <= 2; bz++) {
                        var tx = px + bx, ty = py + by, tz = pz + bz;
                        if (bx == -2 || bx == 2 || by == -1 || by == 3 || bz == -2 || bz == 2) {
                            Level.setTile(tx, ty, tz, 7, 0); // Bedrock
                        } else {
                            Level.setTile(tx, ty, tz, 0, 0); // Air
                        }
                    }
                }
            }

            Level.setTile(px, py + 2, pz, 50, 0); // Torch
            Level.setTile(px, py, pz - 1, 54, 0); // Chest

            pocketCubeState = 1;
            clientMessage("[Pocket] Bedrock room and chest spawned!");

        } else if (pocketCubeState == 1) {
            pocketChestContents = [];
            var cx = pocketOrigin.x, cy = pocketOrigin.y, cz = pocketOrigin.z - 1;

            if (Level.getTile(cx, cy, cz) == 54) {
                for (var slot = 0; slot < 27; slot++) {
                    var id = Level.getChestSlot(cx, cy, cz, slot);
                    var count = Level.getChestSlotCount(cx, cy, cz, slot);
                    var data = Level.getChestSlotData(cx, cy, cz, slot);
                    if (id > 0 && count > 0) {
                        pocketChestContents.push({ slot: slot, id: id, count: count, data: data });
                    }
                }
            }

            for (var i = 0; i < pocketOriginalBlocks.length; i++) {
                var b = pocketOriginalBlocks[i];
                Level.setTile(pocketOrigin.x + b.rx, pocketOrigin.y + b.ry, pocketOrigin.z + b.rz, b.id, b.data);
            }

            pocketCubeState = 2;
            clientMessage("[Pocket] Room saved and removed!");

        } else if (pocketCubeState == 2) {
            pocketOrigin = { x: px, y: py, z: pz };
            pocketOriginalBlocks = [];

            for (var bx = -2; bx <= 2; bx++) {
                for (var by = -1; by <= 3; by++) {
                    for (var bz = -2; bz <= 2; bz++) {
                        var tx = px + bx, ty = py + by, tz = pz + bz;
                        pocketOriginalBlocks.push({
                            rx: bx, ry: by, rz: bz,
                            id: Level.getTile(tx, ty, tz),
                            data: Level.getData(tx, ty, tz)
                        });
                    }
                }
            }

            for (var bx = -2; bx <= 2; bx++) {
                for (var by = -1; by <= 3; by++) {
                    for (var bz = -2; bz <= 2; bz++) {
                        var tx = px + bx, ty = py + by, tz = pz + bz;
                        if (bx == -2 || bx == 2 || by == -1 || by == 3 || bz == -2 || bz == 2) {
                            Level.setTile(tx, ty, tz, 7, 0); // Bedrock
                        } else {
                            Level.setTile(tx, ty, tz, 0, 0); // Air
                        }
                    }
                }
            }

            Level.setTile(px, py + 2, pz, 50, 0); // Torch
            Level.setTile(px, py, pz - 1, 54, 0); // Chest

            var cx = px, cy = py, cz = pz - 1;
            for (var i = 0; i < pocketChestContents.length; i++) {
                var item = pocketChestContents[i];
                Level.setChestSlot(cx, cy, cz, item.slot, item.id, item.data, item.count);
            }

            pocketCubeState = 1;
            clientMessage("[Pocket] Room restored with saved items!");
        }
    }

    // ==========================================
    // المود 3: نظام البناء بالمخططات الذكية
    // ==========================================
    if (itemId == 502) {
        if (p1 == null) {
            p1 = { x: x, y: y, z: z };
            clientMessage("[Blueprint] Point 1 set: (" + x + ", " + y + ", " + z + ")");
        } else if (p2 == null) {
            p2 = { x: x, y: y, z: z };
            clientMessage("[Blueprint] Point 2 set: (" + x + ", " + y + ", " + z + ")");
            
            savedStructure = [];
            var minX = Math.min(p1.x, p2.x), maxX = Math.max(p1.x, p2.x);
            var minY = Math.min(p1.y, p2.y), maxY = Math.max(p1.y, p2.y);
            var minZ = Math.min(p1.z, p2.z), maxZ = Math.max(p1.z, p2.z);
            
            for (var bx = minX; bx <= maxX; bx++) {
                for (var by = minY; by <= maxY; by++) {
                    for (var bz = minZ; bz <= maxZ; bz++) {
                        var id = Level.getTile(bx, by, bz);
                        var data = Level.getData(bx, by, bz);
                        savedStructure.push({
                            rx: bx - minX,
                            ry: by - minY,
                            rz: bz - minZ,
                            id: id,
                            data: data
                        });
                    }
                }
            }
            clientMessage("[Blueprint] Structure saved! Ready to paste.");
            p1 = null; p2 = null;
        }
    }

    if (itemId == 503) {
        if (savedStructure.length == 0) {
            clientMessage("[Blueprint] No structure saved currently!");
        } else {
            for (var i = 0; i < savedStructure.length; i++) {
                var b = savedStructure[i];
                Level.setTile(x + b.rx, y + 1 + b.ry, z + b.rz, b.id, b.data);
            }
            clientMessage("[Blueprint] Structure built successfully!");
        }
    }

    // ==========================================
    // المود 6: ساعة تجميد الزمن
    // ==========================================
    if (itemId == 505) {
        if (timeStopTicks == 0) {
            timeStopTicks = 200; // 10 seconds
            clientMessage("[Time Stop] Time frozen for 10 seconds!");
        }
    }
}


// --------------------------------------------------------------------------
// 4. حلقة التحديث المستمرة لكل تيك (modTick)
// --------------------------------------------------------------------------
function modTick() {
    var player = Player.getEntity();

    // ==========================================
    // المود 6: إيقاف وتجميد الحركة للكيانات
    // ==========================================
    if (timeStopTicks > 0) {
        timeStopTicks--;
        var entities = Entity.getAll();
        for (var i = 0; i < entities.length; i++) {
            var ent = entities[i];
            if (ent != player) {
                Entity.setImmobile(ent, true);
                Entity.setVelX(ent, 0);
                Entity.setVelY(ent, 0);
                Entity.setVelZ(ent, 0);
            }
        }
        if (timeStopTicks == 0) {
            var entities = Entity.getAll();
            for (var i = 0; i < entities.length; i++) {
                Entity.setImmobile(entities[i], false);
            }
            clientMessage("[Time Stop] Time resumed!");
        }
    }
}
