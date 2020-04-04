document.addEventListener("DOMContentLoaded", function() {
    function indexInParent(node) {
        var children = node.parentNode.childNodes;
        var num = 0;
        for (var i=0; i<children.length; i++) {
             if (children[i]==node) return num;
             if (children[i].nodeType==1) num++;
        }
        return -1;
    }
    
    function main_slide_show(n)
    {
        var icons = document.getElementsByClassName('main-slider icon'),
            icons_count = icons.length,
            items = document.getElementsByClassName('main-slider item'),
            current_index = null,
            new_index = null;
        
        for (var i=0; i<icons.length; i++) 
            if (icons[i].className.indexOf('active') > -1)
            {
                current_index = i;
                break;
            }
        
        switch (n)
        {
            case '+1': new_index = icons_count + current_index + 1; break;
            case '-1': new_index = icons_count + current_index - 1; break;
            default: new_index = n; break;
        }
        
        new_index = new_index % icons_count;
        
        //console.log(new_index);
        
        if (new_index != current_index)
        {
            for (var i=0; i<icons.length; i++)
            {
                icons[i].className = icons[i].className.replace(' active', '');
                items[i].className = items[i].className.replace(' active', '');
                
                if (new_index == i)
                {
                    icons[i].className += ' active';
                    items[i].className += ' active';
                }
            }
        }
    }
    
    function slideOnMouseover(e)
    {
        main_slide_show(indexInParent(e.target));
    }
    
    function slideOnClick(e)
    {
        e.preventDefault();
        
        main_slide_show(indexInParent(e.target));
    }
    
    if (document.getElementById('slider_button_left'))
        document.getElementById('slider_button_left').onclick = function(e){
            e.preventDefault();
            
            main_slide_show('-1');
        };
    if (document.getElementById('slider_button_right'))
        document.getElementById('slider_button_right').onclick = function(e){
            e.preventDefault();
            
            main_slide_show('+1');
        };
    Array.prototype.forEach.call(document.getElementsByClassName('main-slider icon'), function(element){
        element.onmouseover = slideOnMouseover;
        element.onclick = slideOnClick;
    });
});