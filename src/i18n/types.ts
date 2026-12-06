export type Translation<T> = { [Key in keyof T]: T[Key] extends string ? string : Translation<T[Key]> };
