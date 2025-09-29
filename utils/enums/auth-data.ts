// ToDo убрать по исполнению
export interface AuthUser {
    username: string;
    password: string;
}
  
export const USERS = {
    student1: {
      username: "capitalv",
      password: "uqKu$PWNs5"
    },
    admin: {
        username: "danil.krasiuk",
        password: "ZoKM3!p?8iv*"
      },
    student2: {
        username: "josiesho",
        password: "uqKu$PWNs5"
    },
    
  } as const;