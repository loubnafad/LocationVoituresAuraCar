import { useEffect, useState } from 'react';


const EMPTY = {
  marque: '', modele: '', annee: new Date().getFullYear(), immatriculation: '',
  prix_par_jour: '', carburant: 'essence', transmission: 'manuelle',
  nb_places: 5, statut: 'disponible', description: '',
};

const STATUT_STYLE = {
  disponible: 'bg-emerald-400/10 text-emerald-300 border border-emerald-400/30',
  louee: 'bg-yellow-400/10 text-yellow-300 border border-yellow-400/30',
  maintenance: 'bg-red-400/10 text-red-300 border border-red-400/30',
};

const INPUT =
  'w-full bg-[#0B1017] border border-white/15 rounded-full px-4 py-2.5 text-white placeholder-gray-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20';

/* Définis EN DEHORS du composant pour ne pas perdre le focus à chaque frappe */
function Field({ label, name, type = 'text', form, onChange, errors, ...rest }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-200 mb-1.5">{label}</label>
      <input type={type} name={name} value={form[name]} onChange={onChange} className={INPUT} {...rest} />
      {errors[name] && <p className="text-red-400 text-xs mt-1">{errors[name][0]}</p>}
    </div>
  );
}

function Select({ label, name, options, form, onChange, errors }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-200 mb-1.5">{label}</label>
      <select name={name} value={form[name]} onChange={onChange} className={INPUT}>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      {errors[name] && <p className="text-red-400 text-xs mt-1">{errors[name][0]}</p>}
    </div>
  );
}

export default function GestionVoitures() {
  const [voitures, setVoitures] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statut, setStatut] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [image, setImage] = useState(null);
  const [editId, setEditId] = useState(null);
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const load = async (p = page) => {
    setLoading(true);
    try {
      const { data } = await getVoitures({ page: p, search, statut });
      setVoitures(data.data);
      setLastPage(data.last_page);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page, statut]);

  const onSearch = (e) => { e.preventDefault(); setPage(1); load(1); };

  const openCreate = () => {
    setForm(EMPTY); setImage(null); setEditId(null); setErrors({}); setOpen(true);
  };

  const openEdit = (v) => {
    setForm({ ...EMPTY, ...v, description: v.description ?? '' });
    setImage(null); setEditId(v.id); setErrors({}); setOpen(true);
  };

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.keys(EMPTY).forEach((k) => fd.append(k, form[k] ?? ''));
    if (image) fd.append('image', image);

    try {
      editId ? await updateVoiture(editId, fd) : await createVoiture(fd);
      setOpen(false);
      load();
    } catch (err) {
      if (err.response?.status === 422) setErrors(err.response.data.errors);
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm('Supprimer cette voiture ?')) return;
    await deleteVoiture(id);
    load();
  };

  const shared = { form, onChange, errors };

  return (
    <div className="min-h-screen bg-[#0B1017] text-white p-6">

      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <span className="inline-block text-xs font-semibold text-cyan-400 border border-cyan-400/60 rounded-full px-4 py-1 mb-2">
            Espace admin
          </span>
          <h1 className="text-3xl font-bold">
            Gestion des <span className="text-cyan-400">voitures</span>
          </h1>
        </div>
        <button onClick={openCreate}
          className="bg-cyan-400 hover:bg-cyan-300 text-[#0B1017] font-bold px-6 py-2.5 rounded-full shadow-lg shadow-cyan-500/30 transition">
          + Ajouter une voiture
        </button>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-3 mb-4">
        <form onSubmit={onSearch} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Marque, modèle, immatriculation..."
            className={`${INPUT} w-72`} />
          <button className="border border-cyan-400/60 text-cyan-400 hover:bg-cyan-400/10 font-semibold px-5 rounded-full transition">
            Rechercher
          </button>
        </form>
        <select value={statut} onChange={(e) => { setStatut(e.target.value); setPage(1); }}
          className={`${INPUT} w-auto`}>
          <option value="">Tous les statuts</option>
          <option value="disponible">Disponible</option>
          <option value="louee">Louée</option>
          <option value="maintenance">Maintenance</option>
        </select>
      </div>

      {/* Tableau */}
      <div className="overflow-x-auto bg-[#101823] border border-white/10 rounded-2xl shadow-xl">
        <table className="min-w-full text-sm">
          <thead className="bg-white/5 text-left text-gray-300">
            <tr>
              {['Image', 'Voiture', 'Immat.', 'Année', 'Prix/jour', 'Statut', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan="7" className="p-6 text-center text-gray-400">Chargement...</td></tr>}
            {!loading && voitures.length === 0 && (
              <tr><td colSpan="7" className="p-6 text-center text-gray-500">Aucune voiture</td></tr>
            )}
            {voitures.map((v) => (
              <tr key={v.id} className="border-t border-white/10 hover:bg-white/5 transition">
                <td className="px-4 py-2">
                  {v.image_url
                    ? <img src={v.image_url} alt="" className="w-20 h-14 object-cover rounded-lg" />
                    : <div className="w-20 h-14 bg-white/10 rounded-lg" />}
                </td>
                <td className="px-4 py-2 font-medium">{v.marque} {v.modele}</td>
                <td className="px-4 py-2 text-gray-300">{v.immatriculation}</td>
                <td className="px-4 py-2 text-gray-300">{v.annee}</td>
                <td className="px-4 py-2 text-cyan-400 font-semibold">{v.prix_par_jour} DH</td>
                <td className="px-4 py-2">
                  <span className={`px-3 py-1 rounded-full text-xs ${STATUT_STYLE[v.statut]}`}>{v.statut}</span>
                </td>
                <td className="px-4 py-2 space-x-3">
                  <button onClick={() => openEdit(v)} className="text-cyan-400 hover:text-cyan-300 hover:underline">Modifier</button>
                  <button onClick={() => onDelete(v.id)} className="text-red-400 hover:text-red-300 hover:underline">Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center gap-4 mt-5 text-gray-300">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}
          className="px-4 py-1.5 border border-white/15 rounded-full hover:border-cyan-400 hover:text-cyan-400 transition disabled:opacity-40 disabled:hover:border-white/15 disabled:hover:text-gray-300">
          Précédent
        </button>
        <span>Page <span className="text-cyan-400 font-semibold">{page}</span> / {lastPage}</span>
        <button disabled={page === lastPage} onClick={() => setPage(page + 1)}
          className="px-4 py-1.5 border border-white/15 rounded-full hover:border-cyan-400 hover:text-cyan-400 transition disabled:opacity-40 disabled:hover:border-white/15 disabled:hover:text-gray-300">
          Suivant
        </button>
      </div>

      {/* Modale */}
      {open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form onSubmit={onSubmit}
            className="bg-[#101823] border border-white/10 rounded-3xl shadow-2xl shadow-cyan-500/10 p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-4">
            <h2 className="text-2xl font-bold">
              {editId ? 'Modifier' : 'Ajouter'} <span className="text-cyan-400">une voiture</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Marque" name="marque" {...shared} />
              <Field label="Modèle" name="modele" {...shared} />
              <Field label="Année" name="annee" type="number" {...shared} />
              <Field label="Immatriculation" name="immatriculation" {...shared} />
              <Field label="Prix par jour (DH)" name="prix_par_jour" type="number" step="0.01" {...shared} />
              <Field label="Nombre de places" name="nb_places" type="number" {...shared} />
              <Select label="Carburant" name="carburant" options={['essence', 'diesel', 'hybride', 'electrique']} {...shared} />
              <Select label="Transmission" name="transmission" options={['manuelle', 'automatique']} {...shared} />
              <Select label="Statut" name="statut" options={['disponible', 'louee', 'maintenance']} {...shared} />
              <div>
                <label className="block text-sm font-semibold text-gray-200 mb-1.5">Image</label>
                <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])}
                  className="w-full text-sm text-gray-400 file:mr-3 file:rounded-full file:border-0 file:bg-cyan-400 file:text-[#0B1017] file:font-semibold file:px-4 file:py-2 hover:file:bg-cyan-300 file:cursor-pointer" />
                {errors.image && <p className="text-red-400 text-xs mt-1">{errors.image[0]}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-200 mb-1.5">Description</label>
              <textarea name="description" value={form.description} onChange={onChange}
                rows="3" className="w-full bg-[#0B1017] border border-white/15 rounded-2xl px-4 py-3 text-white placeholder-gray-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setOpen(false)}
                className="px-5 py-2.5 border border-white/20 text-gray-200 hover:border-cyan-400 hover:text-cyan-400 rounded-full transition">
                Annuler
              </button>
              <button className="px-6 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-[#0B1017] font-bold rounded-full shadow-lg shadow-cyan-500/30 transition">
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}