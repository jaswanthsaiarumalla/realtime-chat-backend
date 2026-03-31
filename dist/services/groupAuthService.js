"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupAuthService = exports.Role = void 0;
var Role;
(function (Role) {
    Role["ADMIN"] = "ADMIN";
    Role["WRITE"] = "WRITE";
    Role["READ"] = "READ";
})(Role || (exports.Role = Role = {}));
const groupMembersDb = [
    { userId: 'user1', groupId: 'groupA', role: Role.ADMIN },
    { userId: 'user2', groupId: 'groupA', role: Role.WRITE },
    { userId: 'user3', groupId: 'groupA', role: Role.READ },
];
exports.groupAuthService = {
    getUserRole: async (userId, groupId) => {
        await new Promise((resolve) => setTimeout(resolve, 50));
        const record = groupMembersDb.find((m) => m.userId === userId && m.groupId === groupId);
        return record ? record.role : null;
    },
    setRole: (userId, groupId, role) => {
        const existing = groupMembersDb.find((m) => m.userId === userId && m.groupId === groupId);
        if (existing) {
            existing.role = role;
        }
        else {
            groupMembersDb.push({ userId, groupId, role });
        }
    }
};
