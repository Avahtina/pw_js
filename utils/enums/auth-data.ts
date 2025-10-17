// ToDo убрать по исполнению
export interface AuthUser {
    username: string;
    password: string;
    otpSecret?: string;
}
  
export const USERS = {
    student1: {
      username: "capitalv",
      password: "uqKu$PWNs5"
    },
    admin: {
        username: "danil.krasiuk",
        otpSecret: "MNDVMS3IJBIWOYLHNU2XKMBVMV3TKTTI",
        password: "Whoi@3333!01"
      },
    student2: {
        username: "josiesho",
        password: "uqKu$PWNs5"
    },
    
  } as const;