import { Button } from '@/components/ui/button'
import { CUSTOM_DATE_OPTIONS } from '@/constants'

const CustomDateOptions = ({ handleSelectCustomOption = f => f }: { handleSelectCustomOption: (date: Date) => void }) => {
    return (
        <div className='sm:col-span-2 border-t px-6 py-4  border-primary/20 z-50'>
            <div className='flex flex-wrap gap-4'>
                {
                    CUSTOM_DATE_OPTIONS.map((customDateOption) => (
                        <Button
                            key={`option_${customDateOption.value}`}
                            onClick={() => handleSelectCustomOption(customDateOption.generator())}
                            className='text-sm px-3 py-3 rounded-base cursor-pointer bg-third hover:bg-third/90 hover:text-white text-white'
                        >
                            {customDateOption.label}
                        </Button>
                    ))
                }
            </div>
        </div>
    )
}

export default CustomDateOptions