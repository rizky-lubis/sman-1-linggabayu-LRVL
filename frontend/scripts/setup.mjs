import {writeFileSync,readFileSync} from "node:fs";
if(!/^[a-zA-Z0-9_-]{32,}$/.test(process.env.SCHOOL_BRIDGE||"")) throw Error("Atur SCHOOL_BRIDGE yang sama dengan backend");
writeFileSync(".env.local",readFileSync(".env.example","utf8").replace("SCHOOL_BRIDGE=","SCHOOL_BRIDGE="+process.env.SCHOOL_BRIDGE),{flag:"wx",mode:0o600});
