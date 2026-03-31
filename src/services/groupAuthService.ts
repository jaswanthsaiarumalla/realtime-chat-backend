export enum Role {
  ADMIN = 'ADMIN',
  WRITE = 'WRITE',
  READ = 'READ',
}

export interface UserGroup {
  userId: string;
  groupId: string;
  role: Role;
}

const groupMembersDb: UserGroup[] = [
  { userId: 'user1', groupId: 'groupA', role: Role.ADMIN },
  { userId: 'user2', groupId: 'groupA', role: Role.WRITE },
  { userId: 'user3', groupId: 'groupA', role: Role.READ },
];

export const groupAuthService = {
  getUserRole: async (userId: string, groupId: string): Promise<Role | null> => {
    await new Promise((resolve) => setTimeout(resolve, 50));
    
    const record = groupMembersDb.find(
      (m) => m.userId === userId && m.groupId === groupId
    );
    
    return record ? record.role : null;
  },
  
  setRole: (userId: string, groupId: string, role: Role) => {
    const existing = groupMembersDb.find(
      (m) => m.userId === userId && m.groupId === groupId
    );
    if (existing) {
      existing.role = role;
    } else {
      groupMembersDb.push({ userId, groupId, role });
    }
  }
};
