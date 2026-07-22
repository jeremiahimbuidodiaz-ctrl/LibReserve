#!/usr/bin/env python3
import os
import sys
from pathlib import Path

def main():
    current_dir = Path(__file__).resolve().parent
    backend_dir = current_dir / 'backend'
    
    sys.path.insert(0, str(backend_dir))
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'udd_backend.settings')
    
    import django
    django.setup()
    
    from django.core.management import call_command
    
    print("\n" + "="*65)
    print(" Universidad de Dagupan (UDD) Library Reservation System")
    print(" Powered by Python Django (Full-Stack Web App)")
    print("="*65)
    
    try:
        call_command('migrate', interactive=False, verbosity=0)
        call_command('seed_db', verbosity=0)
        print(" [+] SQLite Database initialized and seeded successfully.")
    except Exception as e:
        print(f" [!] Database setup warning: {e}")
        
    print(" [+] Server starting at: http://127.0.0.1:5000")
    print(" Press CTRL+C to stop the server.\n" + "="*65 + "\n")
    
    call_command('runserver', '0.0.0.0:5000', use_reloader=False)

if __name__ == '__main__':
    main()
