import { HeaderBarButton } from "@api/HeaderBar";
import { showNotification } from "@api/Notifications";
import { definePluginSettings } from "@api/Settings";
import definePlugin, { OptionType } from "@utils/types";
import { findComponentByCodeLazy } from "@webpack";

/* ================= ICON ================= */
const ICYMIIcon = findComponentByCodeLazy("0-.66-1.75h-4.81a");

/* ================= STATE ================= */
let godModeActive = false;

/* ================= SCRIPT ================= */
function GodMode() {
    if (godModeActive) {
        showNotification({
            title: "God Mode already active!",
            body: "All permissions are already spoofed.",
            dismissOnClick: false,
        });
        return;
    }

    godModeActive = true;

    let _mods = webpackChunkdiscord_app.push([[Symbol()], {}, r => r.c]);
    webpackChunkdiscord_app.pop();

    const findByProps = (...props) => {
        for (const m of Object.values(_mods)) {
            try {
                if (!m?.exports || m.exports === window) continue;
                if (props.every(p => m.exports?.[p])) return m.exports;
                for (const ex in m.exports) {
                    if (props.every(p => m.exports?.[ex]?.[p])) return m.exports[ex];
                }
            } catch { }
        }
    };

    const PermissionStore = findByProps("canBasicChannel");
    const UserStore = findByProps("getUserStoreVersion");
    const GuildStore = findByProps("getGuildCount");

    const setProto = (obj, fields, val) =>
        fields.forEach(f => Object.getPrototypeOf(obj)[f] = val);

    setProto(PermissionStore,
        ["getGuildPermissions", "getChannelPermissions", "computePermissions", "computeBasicPermissions"],
        () => ~0n
    );

    setProto(PermissionStore,
        ["can", "canAccessGuildSettings", "canBasicChannel", "canManageUser", "isRoleHigher"],
        () => true
    );

    PermissionStore.emitChange();

    GuildStore.addChangeListener(() => {
        const uid = UserStore.getCurrentUser().id;
        GuildStore.getGuildsArray().forEach(g => g.ownerId = uid);
    });

    GuildStore.emitChange();

    showNotification({
        title: `God Mode activated!`,
        body: `You now have all possible permissions.`,
        dismissOnClick: false,
    });
}

/* ================= BUTTON ================= */
function GodModeButton() {
    return (
        <HeaderBarButton
            tooltip="God Mode"
            position="bottom"
            className="godmode-button"
            icon={ICYMIIcon}
            onClick={GodMode}
        />
    );
}

const settings = definePluginSettings({
    enableNotifications: {
        type: OptionType.BOOLEAN,
        default: true,
        description: "Turn notifications on/off",
    },
});

module.exports = definePlugin({
    name: "God Mode",
    description: "Console permission spoof (client-sided)\nhttps://github.com/k4g9/discord-godmode",
    authors: [
        {
            name: "k4g9 - github.com/k4g9",
            id: "848987722751410206",
            link: "https://github.com/k4g9",
        },
    ],
    settings,


    headerBarButton: {
        icon: ICYMIIcon,
        render: GodModeButton,
    },
});