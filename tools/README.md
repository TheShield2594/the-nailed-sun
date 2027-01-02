# Tools

Only needed to make new models, voices or sounds. The game builds without any of this.

**Models** need Blender as a Python module: `pip install bpy pillow numpy`. They read from `originals/tripo/`.

```
python3 tools/models/figure.py tallow 1.72 20000 0 0.95     a person onto the game's skeleton
python3 tools/models/animal.py dog 1 9000 dog               a four-legged animal
python3 tools/models/prop.py wcrane 5 0 9000 1024           something that does not move
python3 tools/models/shrink.py 1024 512 tallow.glb          cap the textures
python3 tools/models/thin.py cult.glb robe=5200     fewer triangles, same bones and moves. Needs meshoptimizer, not Blender
python3 tools/models/ground.py FOLDER                       the four ground textures, from Poly Haven scans
python3 tools/models/rock.py assets/game                    the red rocks and the nine standing stones, from nothing. Also needs scipy and scikit-image
```

Then copy the `.glb` into `assets/game/`. The numbers for `figure.py` are examples; the exact ones used for each person were not written down. Compare with `node tests/look/person.js NAME out`.

**Voices:** `node tools/sound/line.mjs "Gus" "New words." --add`, then `python3 tools/sound/voices.py`. The second one says at the top what it needs.

**Sound effects and music:** `takes.py` and `music.py` show how each was made. The recordings and samples they start from are not included, so they do not run as they are.
