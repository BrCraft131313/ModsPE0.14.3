// ================================================
// ModPE Script: Universal Frame Pair Teleportation Portals
// Target Version: Minecraft PE 0.14.3
// Launcher: BlockLauncher / BlockLauncher Pro
// ================================================

var PORTAL_BLOCK = 205; // معرّف مخصص وآمن للبوابة لمنع التعارض

var portalA = null;
var portalB = null;
var teleportCooldown = 0;

// تسجيل البلوكة المخصصة للبوابة
Block.defineBlock(PORTAL_BLOCK, "Teleport Portal", [["portal", 0]], 0, false, 0);
Block.setLightLevel(PORTAL_BLOCK, 14);

function useItem(x, y, z, itemId, blockId, side) {
    if (blockId == PORTAL_BLOCK) return;

    // 1. تجربة التفعيل بالضغط المباشر على بلوكة موضوعة داخل الفراغ
    if (tryBuildPortalX(x, y, z, x, y, z) || tryBuildPortalZ(x, y, z, x, y, z)) {
        preventDefault();
        Level.playSound(x, y, z, "random.glass", 1.0, 1.0);
        return;
    }

    // 2. تجربة التفعيل بالضغط على وجه الإطار الداخلي (الفراغ المباشر)
    var targetX = x;
    var targetY = y;
    var targetZ = z;

    if (side == 0) targetY--;
    else if (side == 1) targetY++;
    else if (side == 2) targetZ--;
    else if (side == 3) targetZ++;
    else if (side == 4) targetX--;
    else if (side == 5) targetX++;

    if (tryBuildPortalX(targetX, targetY, targetZ, x, y, z) || tryBuildPortalZ(targetX, targetY, targetZ, x, y, z)) {
        preventDefault();
        Level.playSound(targetX, targetY, targetZ, "random.glass", 1.0, 1.0);
    }
}

// الفحص هل البلوكة عبارة عن هواء أو البلوكة المضروبة بالداخل
function isAirOrClicked(tx, ty, tz, clickX, clickY, clickZ) {
    var tile = getTile(tx, ty, tz);
    if (tile == 0) return true;
    if (tx == clickX && ty == clickY && tz == clickZ) return true;
    return false;
}

// فحص وبناء البوابة على المحور X (يدعم أي نوع من البلوكات للإطار)
function tryBuildPortalX(startX, startY, startZ, clickX, clickY, clickZ) {
    if (!isAirOrClicked(startX, startY, startZ, clickX, clickY, clickZ)) return false;

    var minX = startX, maxX = startX;
    var minY = startY, maxY = startY;

    while (isAirOrClicked(minX - 1, startY, startZ, clickX, clickY, clickZ) && (startX - minX) < 10) minX--;
    while (isAirOrClicked(maxX + 1, startY, startZ, clickX, clickY, clickZ) && (maxX - startX) < 10) maxX++;
    while (isAirOrClicked(startX, minY - 1, startZ, clickX, clickY, clickZ) && (startY - minY) < 10) minY--;
    while (isAirOrClicked(startX, maxY + 1, startZ, clickX, clickY, clickZ) && (maxY - startY) < 10) maxY++;

    // التأكد من وجود إطار صلب محيط بالفراغ بالكامل
    for (var x = minX; x <= maxX; x++) {
        var bTile = getTile(x, minY - 1, startZ);
        var tTile = getTile(x, maxY + 1, startZ);
        if (bTile == 0 || bTile == PORTAL_BLOCK) return false;
        if (tTile == 0 || tTile == PORTAL_BLOCK) return false;
    }
    for (var y = minY; y <= maxY; y++) {
        var lTile = getTile(minX - 1, y, startZ);
        var rTile = getTile(maxX + 1, y, startZ);
        if (lTile == 0 || lTile == PORTAL_BLOCK) return false;
        if (rTile == 0 || rTile == PORTAL_BLOCK) return false;
    }

    // تعبئة الفراغ الداخلي ببلوكات البوابة
    for (var fillX = minX; fillX <= maxX; fillX++) {
        for (var fillY = minY; fillY <= maxY; fillY++) {
            setTile(fillX, fillY, startZ, PORTAL_BLOCK);
        }
    }

    registerPortal(Math.floor((minX + maxX) / 2), minY, startZ);
    return true;
}

// فحص وبناء البوابة على المحور Z (يدعم أي نوع من البلوكات للإطار)
function tryBuildPortalZ(startX, startY, startZ, clickX, clickY, clickZ) {
    if (!isAirOrClicked(startX, startY, startZ, clickX, clickY, clickZ)) return false;

    var minZ = startZ, maxZ = startZ;
    var minY = startY, maxY = startY;

    while (isAirOrClicked(startX, startY, minZ - 1, clickX, clickY, clickZ) && (startZ - minZ) < 10) minZ--;
    while (isAirOrClicked(startX, startY, maxZ + 1, clickX, clickY, clickZ) && (maxZ - startZ) < 10) maxZ++;
    while (isAirOrClicked(startX, minY - 1, startZ, clickX, clickY, clickZ) && (startY - minY) < 10) minY--;
    while (isAirOrClicked(startX, maxY + 1, startZ, clickX, clickY, clickZ) && (maxY - startY) < 10) maxY++;

    // التأكد من وجود إطار صلب محيط بالفراغ بالكامل
    for (var z = minZ; z <= maxZ; z++) {
        var bTile = getTile(startX, minY - 1, z);
        var tTile = getTile(startX, maxY + 1, z);
        if (bTile == 0 || bTile == PORTAL_BLOCK) return false;
        if (tTile == 0 || tTile == PORTAL_BLOCK) return false;
    }
    for (var y = minY; y <= maxY; y++) {
        var lTile = getTile(startX, y, minZ - 1);
        var rTile = getTile(startX, y, maxZ + 1);
        if (lTile == 0 || lTile == PORTAL_BLOCK) return false;
        if (rTile == 0 || rTile == PORTAL_BLOCK) return false;
    }

    // تعبئة الفراغ الداخلي ببلوكات البوابة
    for (var fillZ = minZ; fillZ <= maxZ; fillZ++) {
        for (var fillY = minY; fillY <= maxY; fillY++) {
            setTile(startX, fillY, fillZ, PORTAL_BLOCK);
        }
    }

    registerPortal(startX, minY, Math.floor((minZ + maxZ) / 2));
    return true;
}

// تسجيل موقع البوابة وربط الثنائيات
function registerPortal(cx, cy, cz) {
    if (portalA === null) {
        portalA = { x: cx, y: cy, z: cz };
        clientMessage("§a[Portal Mod] Portal A registered successfully!");
    } else if (portalB === null) {
        var dx = Math.abs(portalA.x - cx);
        var dy = Math.abs(portalA.y - cy);
        var dz = Math.abs(portalA.z - cz);

        if (dx < 2 && dy < 2 && dz < 2) {
            clientMessage("§c[Portal Mod] This structure is already Portal A!");
            return;
        }

        portalB = { x: cx, y: cy, z: cz };
        clientMessage("§a[Portal Mod] Portal B registered and linked to Portal A!");
    } else {
        portalA = { x: cx, y: cy, z: cz };
        portalB = null;
        clientMessage("§e[Portal Mod] Reset complete! This portal is now Portal A. Click another frame to link.");
    }
}

function modTick() {
    if (teleportCooldown > 0) {
        teleportCooldown--;
        return;
    }

    if (portalA === null || portalB === null) return;

    var px = getPlayerX();
    var py = getPlayerY();
    var pz = getPlayerZ();

    // التأكد من الوقوف الفعلي داخل بلوكة البوابة
    var tileFeet = getTile(Math.floor(px), Math.floor(py), Math.floor(pz));
    var tileBody = getTile(Math.floor(px), Math.floor(py + 1), Math.floor(pz));

    if (tileFeet == PORTAL_BLOCK || tileBody == PORTAL_BLOCK) {
        var distA = Math.sqrt(Math.pow(px - (portalA.x + 0.5), 2) + Math.pow(py - portalA.y, 2) + Math.pow(pz - (portalA.z + 0.5), 2));
        var distB = Math.sqrt(Math.pow(px - (portalB.x + 0.5), 2) + Math.pow(py - portalB.y, 2) + Math.pow(pz - (portalB.z + 0.5), 2));

        if (distA < distB) {
            teleportTo(portalB.x, portalB.y, portalB.z);
        } else {
            teleportTo(portalA.x, portalA.y, portalA.z);
        }
    }
}

function teleportTo(tx, ty, tz) {
    teleportCooldown = 80; // فترة انتظار مدتها 4 ثوانٍ لمنع الانتقال المزدوج
    setPosition(getPlayerEnt(), tx + 0.5, ty + 1, tz + 0.5);
    Level.playSound(tx, ty, tz, "mob.endermen.portal", 1.0, 1.0);
    clientMessage("§b[Portal Mod] Teleported to linked portal!");
}
