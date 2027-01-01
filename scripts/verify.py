"""Run in a clean environment with the pinned PyPI release."""
import io, json, subprocess, contextlib, importlib, inspect
import graphalgo
assert graphalgo.__version__ == '0.1.0.dev1'
data=json.loads(subprocess.check_output(['node','--import','tsx','scripts/snippets.ts']))
failed=0
for module, names, *_ in data["symbols"]:
    mod = importlib.import_module(module)
    for symbol in names.split(", "):
        assert hasattr(mod, symbol), (module, symbol)
data = data["snippets"]
for name,code,*extra in data:
    try:
        if len(extra)==3:
            fn=getattr(importlib.import_module(extra[1]),extra[2])
            assert callable(fn)
        with contextlib.redirect_stdout(io.StringIO()) as out:
            exec(code, {})
        if extra and extra[0]!=None and out.getvalue().strip()!=extra[0].strip():
            raise ValueError(repr(out.getvalue().strip()))
    except Exception as err:
        print('ERROR',name,err)
        failed+=1
print(len(data),'snippets,',failed,'failures')
raise SystemExit(bool(failed))
