// Anti-Fall Damage Mod for MCPE 0.14.3 (Fixed Fly Version)
// يتضمن أمري التفعيل والإلغاء: /af و /antifall

var isAntiFallEnabled = true;

function procCmd(command) {
    var args = command.split(" ");
    var cmd = args[0].toLowerCase();

    if (cmd == "af" || cmd == "antifall") {
        if (args.length > 1) {
            var subCmd = args[1].toLowerCase();
            if (subCmd == "on" || subCmd == "enable") {
                isAntiFallEnabled = true;
                clientMessage("§a[AntiFall] Enabled!");
                return;
            } else if (subCmd == "off" || subCmd == "disable") {
                isAntiFallEnabled = false;
                clientMessage("§c[AntiFall] Disabled!");
                return;
            }
        }
        
        isAntiFallEnabled = !isAntiFallEnabled;
        if (isAntiFallEnabled) {
            clientMessage("§a[AntiFall] Enabled!");
        } else {
            clientMessage("§c[AntiFall] Disabled!");
        }
    }
}

// إلغاء ضرر السقوط بدون التعارض مع الطيران
function entityHurtHook(attacker, victim, halfHearts) {
    if (!isAntiFallEnabled) return;

    if (victim == Player.getEntity()) {
        if (attacker == 0 || attacker == -1 || attacker == null) {
            preventDefault(); // إلغاء ضرر السقوط والبيئة فقط
        }
    }
}
