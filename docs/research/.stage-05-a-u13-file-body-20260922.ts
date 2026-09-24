import { constants as aU13FsConstantsCandidate,type BigIntStats } from 'node:fs';
import * as aU13NativeFsCandidate from 'node:fs/promises';
import * as aU13PathCandidate from 'node:path';
const aU13FileFsCandidate=aU13NativeFsCandidate;
const aU13FileUidCandidate=():number=>{
  if(typeof process.getuid!=='function')throw new TypeError('A U13 file uid unavailable');
  return process.getuid();
};
class AU13FinalFileMismatchCandidate extends Error {
  constructor(){super('A U13 final binding file mismatch');this.name='AU13FinalFileMismatchCandidate';}
}
interface AU13FileCleanupFailureCandidate { readonly edge:'file'|'bindings'|'root';readonly error:unknown }
interface AU13FileOutcomeCandidate {
  readonly failed:boolean;
  readonly primary:unknown;
  readonly cleanup:readonly AU13FileCleanupFailureCandidate[];
}
function aU13FileRequireCandidate(value:boolean):void {if(!value)throw new AU13FinalFileMismatchCandidate();}
function aU13FileSameCandidate(a:BigIntStats,b:BigIntStats):void {
  for(const key of ['dev','ino','mode','uid','gid','nlink','size','mtimeNs','ctimeNs'] as const)aU13FileRequireCandidate(a[key]===b[key]);
}
function aU13DirectoryCandidate(stat:BigIntStats,uid:bigint):void {
  aU13FileRequireCandidate(stat.isDirectory()&&!stat.isSymbolicLink()&&stat.uid===uid&&(stat.mode&0o7777n)===0o700n);
}
function aU13RegularFileCandidate(stat:BigIntStats,uid:bigint,size:number):void {
  aU13FileRequireCandidate(stat.isFile()&&!stat.isSymbolicLink()&&stat.uid===uid&&(stat.mode&0o7777n)===0o600n&&stat.nlink===1n&&stat.size===BigInt(size));
}
// Private A-only mechanism. This result is not a public ledger or Jdb/whole-U13 verdict.
async function runAU13FinalFileCandidate(root:string,binding:CanonicalBindingV4):Promise<AU13FileOutcomeCandidate> {
  const owned:{edge:AU13FileCleanupFailureCandidate['edge'];handle:aU13NativeFsCandidate.FileHandle}[]=[];
  const cleanup:AU13FileCleanupFailureCandidate[]=[];let failed=false,primary:unknown;
  try {
    if(!isCanonicalBindingV4(binding))throw new TypeError('A U13 final binding origin');
    if(typeof root!=='string'||!aU13PathCandidate.isAbsolute(root)||root.includes('\0')||root!==aU13PathCandidate.normalize(root)||root===aU13PathCandidate.parse(root).root||root.endsWith(aU13PathCandidate.sep))throw new TypeError('A U13 final canonical root');
    const expected=Buffer.from(binding.envelopeBytes);aU13FileRequireCandidate(expected.length>=1&&expected.length<=12*1024*1024);
    const uidNumber=aU13FileUidCandidate();if(!Number.isSafeInteger(uidNumber)||uidNumber<0)throw new TypeError('A U13 file uid unavailable');const uid=BigInt(uidNumber);
    const bindings=aU13PathCandidate.join(root,'bindings'),target=aU13PathCandidate.join(bindings,binding.bindingId+'.v4.json');
    aU13FileRequireCandidate(aU13PathCandidate.dirname(target)===bindings);
    aU13FileRequireCandidate(await aU13FileFsCandidate.realpath(root)===root);
    const rootNamed=await aU13FileFsCandidate.lstat(root,{bigint:true});aU13DirectoryCandidate(rootNamed,uid);
    const rootHandle=await aU13FileFsCandidate.open(root,aU13FsConstantsCandidate.O_RDONLY|aU13FsConstantsCandidate.O_DIRECTORY|aU13FsConstantsCandidate.O_NOFOLLOW);owned.push({edge:'root',handle:rootHandle});
    const rootBefore=await rootHandle.stat({bigint:true});aU13DirectoryCandidate(rootBefore,uid);aU13FileSameCandidate(rootNamed,rootBefore);
    const bindingsNamed=await aU13FileFsCandidate.lstat(bindings,{bigint:true});aU13DirectoryCandidate(bindingsNamed,uid);
    const bindingsHandle=await aU13FileFsCandidate.open(bindings,aU13FsConstantsCandidate.O_RDONLY|aU13FsConstantsCandidate.O_DIRECTORY|aU13FsConstantsCandidate.O_NOFOLLOW);owned.push({edge:'bindings',handle:bindingsHandle});
    const bindingsBefore=await bindingsHandle.stat({bigint:true});aU13DirectoryCandidate(bindingsBefore,uid);aU13FileSameCandidate(bindingsNamed,bindingsBefore);
    const fileNamed=await aU13FileFsCandidate.lstat(target,{bigint:true});aU13RegularFileCandidate(fileNamed,uid,expected.length);
    const fileHandle=await aU13FileFsCandidate.open(target,aU13FsConstantsCandidate.O_RDONLY|aU13FsConstantsCandidate.O_NOFOLLOW|aU13FsConstantsCandidate.O_NONBLOCK);owned.push({edge:'file',handle:fileHandle});
    const fileBefore=await fileHandle.stat({bigint:true});aU13RegularFileCandidate(fileBefore,uid,expected.length);aU13FileSameCandidate(fileNamed,fileBefore);
    const bytes=Buffer.alloc(expected.length+1);let used=0;
    while(used<bytes.length){
      const result=await fileHandle.read(bytes,used,bytes.length-used,used);
      aU13FileRequireCandidate(Number.isInteger(result.bytesRead)&&result.bytesRead>=0&&result.bytesRead<=bytes.length-used);
      if(result.bytesRead===0)break;used+=result.bytesRead;
    }
    aU13FileRequireCandidate(used===expected.length&&bytes.subarray(0,used).equals(expected));
    const fileAfter=await fileHandle.stat({bigint:true});aU13RegularFileCandidate(fileAfter,uid,expected.length);aU13FileSameCandidate(fileBefore,fileAfter);
    const fileNow=await aU13FileFsCandidate.lstat(target,{bigint:true});aU13RegularFileCandidate(fileNow,uid,expected.length);aU13FileSameCandidate(fileAfter,fileNow);
    const bindingsAfter=await bindingsHandle.stat({bigint:true});aU13DirectoryCandidate(bindingsAfter,uid);aU13FileSameCandidate(bindingsBefore,bindingsAfter);
    const bindingsNow=await aU13FileFsCandidate.lstat(bindings,{bigint:true});aU13DirectoryCandidate(bindingsNow,uid);aU13FileSameCandidate(bindingsAfter,bindingsNow);
    const rootAfter=await rootHandle.stat({bigint:true});aU13DirectoryCandidate(rootAfter,uid);aU13FileSameCandidate(rootBefore,rootAfter);
    const rootNow=await aU13FileFsCandidate.lstat(root,{bigint:true});aU13DirectoryCandidate(rootNow,uid);aU13FileSameCandidate(rootAfter,rootNow);
    aU13FileRequireCandidate(await aU13FileFsCandidate.realpath(root)===root);
  }catch(error){failed=true;primary=error;}
  for(let i=owned.length-1;i>=0;i--){const {edge,handle}=owned[i]!;try{await handle.close();}catch(error){cleanup.push(Object.freeze({edge,error}));if(!failed){failed=true;primary=error;}}}
  return Object.freeze({failed,primary,cleanup:Object.freeze(cleanup)});
}
