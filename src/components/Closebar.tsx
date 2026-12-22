
import { X } from "lucide-react"
import { useDeleteNode } from "../helpers/delete-node"

export const CloseBar = ({id, title = 'en.wikipedia.org'} : {id :string; title?: string}) => {

   const deleteNode = useDeleteNode()

    return (
        <div className="w-full bg-neutral-300 dark:bg-neutral-800 h-fit rounded-t-xs border border-neutral-400 dark:border-neutral-700 flex justify-between items-center inset-shadow-sm inset-shadow-neutral-200/50 dark:inset-shadow-neutral-950/40 duration-200">
            <p className="text-white dark:text-neutral-200 pl-1 text-xs font-bold text-shadow-lg truncate max-w-[90%]">{title}</p>
            <button onClick={() => deleteNode(id)} className="text-white dark:text-neutral-300 p-1 text-center flex items-center justify-center hover:text-neutral-500 dark:hover:text-white duration-300 h-full cursor-pointer">
                <X size={15}/>
            </button>
        </div>
    )
}